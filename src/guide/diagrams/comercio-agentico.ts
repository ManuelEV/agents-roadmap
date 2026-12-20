import type { IsoSpec } from '../components/iso/types'

const json = (v: unknown) => JSON.stringify(v, null, 2)

/* -------------------------------------------------------------------------- */
/* Una compra de punta a punta: qué protocolo cubre cada tramo                 */
/* -------------------------------------------------------------------------- */

/** Perfil de negocio UCP (forma de la spec `2026-08-25`, con el dominio de Andes Market). */
const UCP_PROFILE = {
  ucp: {
    version: '2026-08-25',
    services: {
      'dev.ucp.shopping': [
        { transport: 'rest', endpoint: 'https://andesmarket.cl/ucp/v1' },
        { transport: 'mcp', endpoint: 'https://andesmarket.cl/ucp/mcp' },
        { transport: 'a2a', endpoint: 'https://andesmarket.cl/.well-known/agent-card.json' },
        { transport: 'embedded' },
      ],
    },
    capabilities: {
      'dev.ucp.shopping.checkout': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.fulfillment': [{ version: '2026-08-25', extends: 'dev.ucp.shopping.checkout' }],
    },
  },
}

/** Open Payment Mandate de AP2 v0.2 (forma del ejemplo de la spec; monto y moneda adaptados). */
const OPEN_PAYMENT_MANDATE = {
  vct: 'mandate.payment.open.1',
  constraints: [
    { type: 'payment.amount_range', currency: 'CLP', max: 35000, min: 0 },
    { type: 'payment.allowed_payees', allowed: [{ '...': 'oEH7i1gyb-zn6awwjy57LvzxkQDfD-8tvlC2XuIkgOA' }] },
    { type: 'payment.reference', conditional_transaction_id: 'FzLoxbbtgQGYZxoSM2NJYJtkFTSsdfUBoVEQ12k7JN8' },
  ],
  cnf: { jwk: { crv: 'P-256', kty: 'EC', x: '…', y: '…' } },
  iat: 1777342357,
  exp: 1777345957,
}

export const comercioCompra: IsoSpec = {
  id: 'comercio-compra',
  title: 'Un agente compra en Andes Market: qué protocolo cubre cada tramo',
  summary:
    'Camila le encarga a su agente de compras el polar de Andes Market con un tope de precio. El recorrido usa **UCP** para el checkout, **AP2** para probar qué autorizó Camila, **Web Bot Auth** para que Andes Market sepa quién llama y una **credencial acotada** que llega al PSP sin que el agente vea la tarjeta. Es un recorrido **ilustrativo**: a diciembre de 2026 el checkout nativo dentro de un agente no está disponible para comercios chilenos. Los payloads siguen la forma de las specs (UCP `2026-08-25`, AP2 v0.2.0), con datos de ejemplo.',
  height: 500,
  layout: 'sequence',
  lanes: ['user', 'agent', 'cp', 'profile', 'shop', 'psp'],
  nodes: [
    { id: 'user', label: 'Camila', sub: 'compradora', at: [-3.4, 0], shape: 'person', tone: 'user', icon: 'user', info: 'La persona que compra. No está frente al checkout: delega con límites (monto máximo, comercio permitido) y firma esa delegación en una superficie de confianza.' },
    { id: 'agent', label: 'Agente', sub: 'de compras', at: [0, 0], shape: 'tall', tone: 'agent', icon: 'bot', info: 'La app de IA que compra en nombre de Camila. En ACP, UCP y AP2 **no** es el *merchant of record*: arma el carrito y presenta pruebas, pero vende Andes Market.' },
    { id: 'cp', label: 'Wallet', sub: 'credenciales', at: [0, -3.6], shape: 'hex', tone: 'guard', icon: 'key', info: 'El *Credential Provider* de AP2: guarda el medio de pago real y entrega una credencial acotada (token de red, shared payment token). El agente nunca ve el número de la tarjeta.' },
    { id: 'profile', label: 'Perfil UCP', sub: '/.well-known/ucp', at: [3.6, -3.6], shape: 'doc', tone: 'protocol', icon: 'card', info: 'Documento público donde Andes Market declara versión, transportes (`rest`, `mcp`, `a2a`, `embedded`), capacidades y las claves con que firma. En ACP el equivalente es `/.well-known/acp.json`.' },
    { id: 'shop', label: 'Andes Market', sub: 'checkout como API', at: [3.6, 0], shape: 'tall', tone: 'tool', icon: 'server', info: 'El comercio. Hospeda las sesiones de checkout, revalida precio y stock, verifica la firma del agente y el Checkout Mandate, y sigue siendo el *merchant of record*: el pedido, el despacho y la devolución son suyos.' },
    { id: 'psp', label: 'PSP', sub: 'del comercio', at: [7.2, 0], shape: 'cylinder', tone: 'infra', icon: 'lock', info: 'El procesador de pagos de Andes Market (*Merchant Payment Processor* en AP2). Recibe la credencial acotada y verifica el Payment Mandate antes de autorizar.' },
  ],
  edges: [
    { from: 'user', to: 'agent' },
    { from: 'agent', to: 'cp', route: 'z' },
    { from: 'agent', to: 'profile', route: 'z' },
    { from: 'agent', to: 'shop', label: 'UCP' },
    { from: 'shop', to: 'psp' },
  ],
  steps: [
    {
      title: '1 · Delegar con límites (AP2)',
      body: 'Camila pide: "compra el polar talla M en Andes Market si cuesta menos de $35.000". Como no va a estar presente al pagar, firma **mandatos abiertos** en una superficie de confianza: un Checkout Mandate (comercios y productos permitidos) y un Payment Mandate con *constraints*. La clave del agente queda ligada en `cnf`.',
      flows: ['user>agent: tope $35.000', 'agent>user: pide firma', 'user>agent: mandatos abiertos'],
      data: { title: 'Open Payment Mandate decodificado (forma de AP2 v0.2; monto adaptado)', lang: 'json', content: json(OPEN_PAYMENT_MANDATE), hl: ['"vct"', 'payment.amount_range', 'payment.allowed_payees', '"cnf"'] },
    },
    {
      title: '2 · Descubrir al comercio (UCP)',
      body: 'El agente ya conoce el producto por el **feed** que Andes Market publicó. Para comprar, lee el perfil en `/.well-known/ucp`: qué transportes ofrece, qué capacidades soporta y con qué claves firma. El feed sirve para descubrir; no confirma precio ni stock.',
      flows: ['agent>profile: GET /.well-known/ucp', 'profile>agent: transportes y capacidades'],
      data: { title: 'GET https://andesmarket.cl/.well-known/ucp (extracto)', lang: 'json', content: json(UCP_PROFILE), hl: ['"transport": "rest"', '"transport": "mcp"', '"dev.ucp.shopping.checkout"'] },
    },
    {
      title: '3 · Identificarse y crear el checkout',
      body: 'El agente crea la sesión con una petición **firmada** (HTTP Message Signatures, RFC 9421), anuncia su perfil en `UCP-Agent` y envía una `Idempotency-Key`. Andes Market verifica la firma contra las claves publicadas, revalida precio y stock y responde con el checkout y su firma (`checkoutSignature`).',
      flows: ['agent>shop: POST /checkout-sessions (firmado)', 'shop>agent: checkout + checkoutSignature'],
      data: {
        title: 'crear la sesión · agente → Andes Market',
        lang: 'http',
        content: [
          'POST /ucp/v1/checkout-sessions HTTP/1.1',
          'Host: andesmarket.cl',
          'UCP-Agent: profile="https://platform.example/.well-known/ucp"',
          'Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000',
          'Content-Digest: sha-256=:X48E9q...:',
          'Signature-Input: sig1=("@method" "@authority" "@path" "ucp-agent" "idempotency-key" "content-digest" "content-type");keyid="platform-2025"',
          'Signature: sig1=:6G4i8TS6oUkGrx8KnCFUpsSPwd74...:',
          '',
          '{"line_items":[{"item":{"id":"polar-m-azul"},"quantity":1}]}',
        ].join('\n'),
        hl: ['UCP-Agent', 'Idempotency-Key', 'Signature-Input', 'Signature: sig1'],
      },
    },
    {
      title: '4 · Cerrar los mandatos',
      body: 'El total quedó bajo el tope, así que el agente firma con **su propia clave** los mandatos **cerrados**: el Checkout Mandate, atado a este checkout por `checkout_hash`, y el Payment Mandate. Con el segundo, el proveedor de credenciales entrega una credencial que solo sirve para este pago.',
      flows: ['agent>cp: Payment Mandate', 'cp>agent: credencial acotada'],
      data: {
        title: 'los dos mandatos de AP2 v0.2 y quién verifica cada uno',
        lang: 'yaml',
        content: [
          'checkout_mandate:',
          '  vct_abierto: mandate.checkout.open.1   # lo firma Camila, con constraints',
          '  vct_cerrado: mandate.checkout.1        # lo firma el agente (clave ligada en cnf)',
          '  se_ata_con: checkout_hash sobre el JWT que firmó el comercio',
          '  lo_verifica: el comercio',
          'payment_mandate:',
          '  vct_abierto: mandate.payment.open.1',
          '  vct_cerrado: mandate.payment.1',
          '  lo_verifica: proveedor de credenciales, red y procesador',
          'formato: SD-JWT (divulgación selectiva)',
          'regla: los verificadores siempre reciben mandatos cerrados',
        ].join('\n'),
        hl: ['mandate.checkout.1 ', 'mandate.payment.1', 'lo_verifica'],
      },
    },
    {
      title: '5 · Completar el checkout',
      body: 'El agente completa la sesión y adjunta los dos mandatos y la credencial. Andes Market verifica el **Checkout Mandate**: tiene la prueba de que un humano autorizó esta compra, por este monto y en este comercio. En **ACP** el mismo tramo lleva un token delegado en `payment_data`.',
      flows: ['agent>shop: POST …/complete + mandatos'],
      data: {
        title: 'el mismo tramo en ACP: completar con un shared payment token (RFC, recortado)',
        lang: 'json',
        content: json({ payment_data: { handler_id: 'card_tokenized', instrument: { type: 'card', credential: { type: 'spt', token: 'spt_123' } } } }),
        hl: ['"handler_id"', '"type": "spt"'],
      },
    },
    {
      title: '6 · Cobrar en el PSP',
      body: 'Andes Market cobra con su propio procesador, como cualquier otra venta. El PSP recibe la credencial acotada y verifica el **Payment Mandate**. El ejemplo es de Stripe con un shared payment token; a diciembre de 2026 los SPT no están disponibles en América Latina; allí la vía son los tokens de red de las marcas de tarjeta.',
      flows: ['shop>psp: token + mandato', 'psp>shop: pago autorizado'],
      data: {
        title: 'cobrar con un SPT (documentación de Stripe, API en preview)',
        lang: 'bash',
        content: [
          'curl https://api.stripe.com/v1/payment_intents \\',
          '  -H "Stripe-Version: 2026-09-30.preview" \\',
          '  -d amount=1000 -d currency=usd \\',
          '  -d "payment_method_data[shared_payment_granted_token]={{SHARED_PAYMENT_TOKEN_ID}}" \\',
          '  -d confirm=true',
        ].join('\n'),
        hl: ['shared_payment_granted_token'],
      },
    },
    {
      title: '7 · Pedido y recibos',
      body: 'El pedido existe en los sistemas de Andes Market. El agente recibe la confirmación y los **recibos** firmados (Checkout Receipt y Payment Receipt), y avisa a Camila. Guarda mandatos, recibos y el id de la sesión: son la evidencia si después hay una disputa.',
      flows: ['shop>agent: pedido + recibos', 'agent>user: compra hecha'],
      data: {
        title: 'qué cubre cada protocolo en este recorrido',
        lang: 'yaml',
        content: [
          'feed_y_catalogo:        { capa: comercio,    protocolo: "UCP o ACP" }',
          'identidad_del_agente:   { capa: identidad,   protocolo: "Web Bot Auth (RFC 9421) · Visa TAP" }',
          'carrito_y_checkout:     { capa: comercio,    protocolo: "UCP o ACP" }',
          'prueba_de_autorizacion: { capa: mandatos,    protocolo: "AP2 (extensión de UCP y de A2A)" }',
          'credencial_de_pago:     { capa: credencial,  protocolo: "token de red · SPT · wallet" }',
          'cobro:                  { capa: PSP,         protocolo: "el procesador del comercio, sin cambios" }',
          'pedido_y_posventa:      { capa: comercio,    protocolo: "UCP o ACP + sistemas del comercio" }',
        ].join('\n'),
        hl: ['prueba_de_autorizacion', 'credencial_de_pago'],
      },
    },
  ],
}

/* -------------------------------------------------------------------------- */
/* Pago por llamada sobre HTTP 402                                             */
/* -------------------------------------------------------------------------- */

/** Objeto `PaymentRequired` de la spec x402 v2. */
const PAYMENT_REQUIRED = {
  x402Version: 2,
  error: 'PAYMENT-SIGNATURE header is required',
  resource: { url: 'https://api.example.com/premium-data', mimeType: 'application/json' },
  accepts: [
    {
      scheme: 'exact',
      network: 'eip155:84532',
      amount: '10000',
      asset: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
      payTo: '0x209693Bc6afc0C5328bA36FaF03C514EF312287C',
      maxTimeoutSeconds: 60,
      extra: { name: 'USDC', version: '2' },
    },
  ],
}

export const comercio402: IsoSpec = {
  id: 'comercio-402',
  title: 'Pago por llamada con HTTP 402 (x402 y MPP)',
  summary:
    'Otro problema, otra capa: un agente necesita pagar **una llamada** a una API, una herramienta MCP o un contenido, sin cuenta previa ni checkout. El servidor responde **402 Payment Required** con sus condiciones, el agente reintenta con un pago firmado y recibe el recurso. Los mensajes son los de **x402 v2**; el último paso muestra en qué cambia **MPP**. No reemplaza al checkout retail: aquí no hay carrito, despacho ni devoluciones.',
  height: 460,
  layout: 'sequence',
  lanes: ['agent', 'wallet', 'api', 'fac'],
  nodes: [
    { id: 'agent', label: 'Agente', sub: 'cliente HTTP o MCP', at: [0, 0], shape: 'tall', tone: 'agent', icon: 'bot', info: 'Cualquier agente que consume un recurso de pago: una API de datos, una herramienta MCP, una página. No tiene cuenta ni API key con ese proveedor.' },
    { id: 'wallet', label: 'Billetera', sub: 'con límite de gasto', at: [0, -3.6], shape: 'hex', tone: 'guard', icon: 'key', info: 'Firma la autorización de pago. El límite (por sesión, por llamada) debe aplicarse **fuera del modelo**: es la diferencia entre un micropago y un agente que vacía la billetera en un bucle.' },
    { id: 'api', label: 'API de pago', sub: 'API · tool MCP', at: [3.8, 0], shape: 'box', tone: 'tool', icon: 'server', info: 'El servidor que cobra por llamada. Publica precio, red y destinatario en la respuesta 402 y entrega el recurso cuando el pago se verifica.' },
    { id: 'fac', label: 'Facilitador', sub: '/verify · /settle', at: [7.6, 0], shape: 'cylinder', tone: 'infra', icon: 'check', info: 'Servicio de x402 que verifica la firma y liquida en la red (`POST /verify`, `POST /settle`, `GET /supported`). No puede mover fondos fuera de lo que el cliente firmó.' },
  ],
  edges: [
    { from: 'agent', to: 'wallet', route: 'z' },
    { from: 'agent', to: 'api', label: 'HTTP' },
    { from: 'api', to: 'fac' },
  ],
  steps: [
    {
      title: '1 · Pedir el recurso',
      body: 'El agente llama al recurso como a cualquier otro, sin credenciales de pago. No hubo registro, contrato ni API key: el precio se negocia en la propia respuesta HTTP.',
      flows: ['agent>api: GET /premium-data'],
      data: { title: 'petición sin pago', lang: 'http', content: ['GET /premium-data HTTP/1.1', 'Host: api.example.com', 'Accept: application/json'].join('\n'), hl: ['GET /premium-data'] },
    },
    {
      title: '2 · 402 con las condiciones',
      body: 'El servidor responde **402 Payment Required**. En x402 v2 las condiciones viajan en la cabecera `PAYMENT-REQUIRED` (JSON en base64): esquema (`exact`, `upto`…), red en formato CAIP-2, monto, activo y destinatario.',
      flows: ['api>agent: 402 + PAYMENT-REQUIRED'],
      data: { title: 'PaymentRequired decodificado (spec x402 v2)', lang: 'json', content: json(PAYMENT_REQUIRED), hl: ['"x402Version"', '"scheme"', '"network"', '"amount"', '"payTo"'] },
    },
    {
      title: '3 · Firmar dentro del límite',
      body: 'El agente pide a su billetera una autorización por ese monto exacto. Si supera el límite de la sesión, la llamada se corta aquí, sin consultar al modelo. Con la firma, reintenta la misma petición con la cabecera `PAYMENT-SIGNATURE`.',
      flows: ['agent>wallet: firmar pago', 'wallet>agent: pago firmado', 'agent>api: GET + PAYMENT-SIGNATURE'],
      data: {
        title: 'reintento con el pago firmado',
        lang: 'http',
        content: ['GET /premium-data HTTP/1.1', 'Host: api.example.com', 'Accept: application/json', 'PAYMENT-SIGNATURE: <PaymentPayload en base64>'].join('\n'),
        hl: ['PAYMENT-SIGNATURE'],
      },
    },
    {
      title: '4 · Verificar, entregar y liquidar',
      body: 'En el flujo por defecto (`authorization`) el servidor **verifica** el pago con el facilitador, entrega el recurso y después **liquida**. La respuesta al agente lleva la cabecera `PAYMENT-RESPONSE`.',
      flows: ['api>fac: POST /verify', 'fac>api: firma válida', 'api>agent: 200 + PAYMENT-RESPONSE', 'api>fac: POST /settle'],
      data: {
        title: 'las tres cabeceras de x402 v2 y la API del facilitador',
        lang: 'yaml',
        content: [
          'cabeceras:                 # todas llevan JSON en base64',
          '  PAYMENT-REQUIRED:  servidor → cliente   # condiciones',
          '  PAYMENT-SIGNATURE: cliente → servidor   # pago firmado',
          '  PAYMENT-RESPONSE:  servidor → cliente   # respuesta sobre el pago',
          'facilitador:',
          '  - POST /verify',
          '  - POST /settle',
          '  - GET /supported',
          'en_v1_eran: [X-PAYMENT, X-PAYMENT-RESPONSE]',
        ].join('\n'),
        hl: ['PAYMENT-REQUIRED', 'PAYMENT-SIGNATURE', 'PAYMENT-RESPONSE', 'POST /settle'],
      },
    },
    {
      title: '5 · El mismo bucle en MPP',
      body: '**MPP** (Stripe y Tempo) usa el mismo 402 pero lo modela como un esquema de autenticación HTTP llamado `Payment`: el servidor desafía con `WWW-Authenticate: Payment`, el cliente responde con `Authorization: Payment` y recibe un recibo. Además de stablecoins admite tarjetas.',
      focus: ['agent', 'api'],
      flows: ['api>agent: 402 · WWW-Authenticate', 'agent>api: Authorization: Payment'],
      data: {
        title: 'x402 y MPP lado a lado (diciembre de 2026)',
        lang: 'yaml',
        content: [
          'x402:',
          '  version: "Protocol Version 2 (v2.0, 2025-12-09)"',
          '  gobierno: "x402 Foundation · Linux Foundation (operativa desde 2026-07-14)"',
          '  mensajes: [PAYMENT-REQUIRED, PAYMENT-SIGNATURE, PAYMENT-RESPONSE]',
          '  esquemas: [exact, upto, batch-settlement, auth-capture]',
          '  transportes: [HTTP, MCP, A2A]',
          'mpp:',
          '  lanzamiento: "2026-03-18 · Stripe + Tempo"',
          '  gobierno: "borradores IETF del esquema HTTP Payment"',
          '  mensajes: ["WWW-Authenticate: Payment", "Authorization: Payment"]',
          '  flujo: "Challenge → Credential → Receipt"',
          '  intents: [charge, session, subscription]',
          '  medios: "tarjetas (vía SPT en Stripe) y stablecoins"',
        ].join('\n'),
        hl: ['PAYMENT-REQUIRED', 'WWW-Authenticate: Payment', 'Challenge → Credential → Receipt'],
      },
    },
  ],
}
