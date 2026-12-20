# Comercio agéntico y pagos de agentes — hoja de datos verificada (delta 2026-12)

> Investigación hecha el **2026-12-20**. Cada dato lleva URL y la fecha visible en la página. "(no verificado)" = solo lo vi en fuente secundaria o en el resumen de un buscador, no en la fuente primaria. Los repos de GitHub se leyeron directamente (`raw.githubusercontent.com` / API de GitHub) ese mismo día.
>
> Convención: "comercio" = merchant/seller; "PSP" = procesador de pagos; "agente" = la plataforma de IA que compra en nombre del usuario.

## 0. Mapa en 60 segundos

- Hay **cuatro capas** distintas que suelen mezclarse:
  1. **Protocolo de comercio** (catálogo, carrito, checkout, pedidos): **ACP** (OpenAI + Stripe + Meta) y **UCP** (Google + Shopify y otros).
  2. **Autorización verificable del usuario** (prueba criptográfica de "qué autorizó el humano"): **AP2** (Google → FIDO Alliance) y **Verifiable Intent** (Mastercard → FIDO Alliance).
  3. **Credencial de pago acotada** (el agente nunca ve el PAN): **Shared Payment Token** de Stripe, **tokens agénticos de red** (Visa Intelligent Commerce, Mastercard Agent Pay, Amex ACE), **ChatGPT Wallet**, Google Pay.
  4. **Pagos máquina-a-máquina por HTTP 402** (APIs, herramientas MCP, contenido; micropagos): **x402** (Coinbase → x402 Foundation / Linux Foundation) y **MPP** (Stripe + Tempo).
- Transversal: **identidad del agente ante el sitio** = **Web Bot Auth** (firmas HTTP RFC 9421, borrador IETF) y, encima, **Visa Trusted Agent Protocol**.
- Estado real a fin de 2026: las compras de consumidores vía agentes corren **casi todas sobre tarjetas y wallets existentes**; x402/stablecoins quedó en micropagos sub-dólar (CoinDesk, 11-dic-2026, https://www.coindesk.com/business/2026/12/11/ai-agents-went-mainstream-in-2026-but-their-use-of-crypto-was-mostly-limited-to-micropayments-that-might-not-change-in-2027).

---

## 1. Agentic Commerce Protocol (ACP)

### Qué es y quién lo mantiene
- Definición oficial: "an interaction model and open standard for connecting buyers, their AI agents, and businesses to complete purchases seamlessly". Licencia Apache 2.0, estado **`beta`**. — README del repo, https://github.com/agentic-commerce-protocol/agentic-commerce-protocol (último push 2026-07-18; 1.619 estrellas al 2026-12-20).
- El README dice "maintained by **OpenAI** and **Stripe**"; `MAINTAINERS.md` lista como *lead maintainers* **OpenAI, Stripe y Meta**; el changelog `unreleased/add-meta-tsc-member.md` registra a **Meta como Seat 3 del Technical Steering Committee**. — https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/MAINTAINERS.md
- Stripe ya lo describe como "an open standard created by Stripe, OpenAI, and Meta". — https://docs.stripe.com/agentic-commerce/protocols/acp (sin fecha visible; consultado 2026-12-20).
- Gobernanza: TSC de hasta **7 asientos**, uno por organización; los asientos los designan los *Founding Maintainers* (OpenAI y Stripe), que conservan veto de último recurso. Cambios mayores vía **SEP** (Specification Enhancement Proposal). No está donado a ninguna fundación. — https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/docs/governance.md

### Versiones (versionado por fecha `YYYY-MM-DD`)
- `2025-09-29` inicial · `2025-12-12` mejoras de fulfillment · `2026-01-16` negociación de capacidades · `2026-01-30` extensiones, descuentos, payment handlers · **`2026-04-17` (última estable): cart, feed, orders, authentication y MCP**. `spec/unreleased/` acumula cambios posteriores. — README del repo.
- **No hay release nuevo desde abril de 2026** y el último commit en `main` es del 2026-07-18 (SEP "Optional product URL on checkout Item", autor de Meta). — API de GitHub, consultado 2026-12-20.
- Novedades de `2026-04-17` (https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/changelog/2026-04-17.md):
  - **Cart**: `POST /carts`, `GET /carts/{id}`, `PUT /carts/{id}`, `POST /carts/{id}/cancel`.
  - **Feed API** (modelo *push*: el comercio empuja el catálogo al agente): `POST /feeds`, `GET /feeds/{id}`, `GET /feeds/{id}/products`, `PATCH /feeds/{id}/products`; ingesta por archivo con `metadata.json` + `products.jsonl`.
  - **Discovery**: documento público `/.well-known/acp.json`.
  - **MCP Transport Binding**: 5 tools — `create_checkout_session`, `get_checkout_session`, `update_checkout_session`, `complete_checkout_session`, `cancel_checkout_session`.
  - **Delegate Authentication** (3DS2 delegado), **Orders** nativos, **Marketing consent**, cantidades decimales (B2B), pago *seller-backed* (`dev.acp.seller_backed`: `saved_card`, `gift_card`, `points`, `store_credit`), idempotencia obligatoria, firma de webhooks estilo Stripe (`Merchant-Signature: t=<unix>,v1=<hex>`, HMAC-SHA256, tolerancia recomendada 300 s).

### Roles
- **Buyer** (persona), **Agent** (la app de IA; no es *merchant of record*), **Business/Seller** (comercio; sigue siendo merchant of record y usa su infraestructura), **Payment provider / PSP** (emite y procesa el token delegado). — README del repo.

### Flujo de checkout y endpoints (REST, los hospeda el comercio)
Fuente: `rfcs/rfc.agentic_checkout.md` y `spec/2026-04-17/openapi/openapi.agentic_checkout.yaml`.

| Paso | Endpoint | operationId |
|---|---|---|
| Crear | `POST /checkout_sessions` | `createCheckoutSession` |
| Actualizar | `POST /checkout_sessions/{checkout_session_id}` | `updateCheckoutSession` |
| Leer | `GET /checkout_sessions/{checkout_session_id}` | `getCheckoutSession` |
| Completar (crea el pedido) | `POST /checkout_sessions/{checkout_session_id}/complete` | `completeCheckoutSession` |
| Cancelar | `POST /checkout_sessions/{checkout_session_id}/cancel` | `cancelCheckoutSession` |

- Cabeceras: `Authorization: Bearer <token>` (req.), `API-Version: <fecha>` (req.), `Idempotency-Key` (req. en todo POST), `Request-Id`, `Signature` (base64url sobre JSON canónico) y `Timestamp` (RFC 3339) recomendadas. Montos **siempre enteros en unidad menor**.
- Webhooks de pedido (`order_create`, `order_update`) del comercio hacia el agente.
- Petición de creación (copiada del RFC §9.1):

```json
{
  "items": [{ "id": "item_456", "quantity": 1 }],
  "fulfillment_details": {
    "name": "test",
    "phone_number": "15551234567",
    "email": "test@example.com",
    "address": { "name": "test", "line_one": "1234 Chat Road", "line_two": "",
                 "city": "San Francisco", "state": "CA", "country": "US", "postal_code": "94131" }
  }
}
```

- Completar con token delegado (RFC §9.5, recortado):

```json
{
  "payment_data": {
    "handler_id": "card_tokenized",
    "instrument": { "type": "card", "credential": { "type": "spt", "token": "spt_123" } }
  }
}
```

- Error plano (sin envoltorio): `{"type":"invalid_request","code":"invalid","message":"Description","param":"$.line_items[0].quantity"}`; `type` ∈ `invalid_request | processing_error | service_unavailable`.
- Negociación de versión: `{"type":"invalid_request","code":"unsupported_api_version","supported_versions":["2026-01-30","2025-09-29"]}`.
- Descubrimiento (`rfcs/rfc.discovery.md`):

```json
{
  "protocol": { "name": "acp", "version": "2025-09-29", "supported_versions": ["2025-09-29"] },
  "api_base_url": "https://merchant.example.com/api",
  "transports": ["rest"],
  "capabilities": { "services": ["checkout"] }
}
```

### Delegated Payment (lo hospeda el PSP)
- `POST /agentic_commerce/delegate_payment` (operationId `delegatePayment`). El agente envía el medio de pago + un **`allowance`**; el PSP devuelve un token (`"id": "vt_01J8Z3WXYZ9ABC"`) que **solo sirve dentro de ese allowance** y caduca en `allowance.expires_at`. — `rfcs/rfc.delegate_payment.md`.

```json
"allowance": {
  "reason": "one_time",
  "max_amount": 2000,
  "currency": "usd",
  "checkout_session_id": "csn_01HV3P3...",
  "merchant_id": "acme",
  "expires_at": "2025-10-09T07:20:50.52Z"
},
"risk_signals": [ { "type": "card_testing", "score": 10, "action": "manual_review" } ]
```

### Shared Payment Token (SPT) de Stripe — la implementación de referencia
Fuente: https://docs.stripe.com/agentic-commerce/concepts/shared-payment-tokens (API `Stripe-Version: 2026-09-30.preview`; consultado 2026-12-20).
- "Shared payment tokens (SPTs) grant sellers scoped access to customers' payment methods for agent-initiated purchases." Flujo: cliente → agente emite SPT en Stripe → agente envía SPT al comercio → comercio crea `PaymentIntent` con el SPT.
- Límites: `usage_limits[currency]`, `usage_limits[max_amount]`, `usage_limits[expires_at]`, y `usage_limits.recurring_interval` para recurrentes.
- Uso por el comercio:

```bash
curl https://api.stripe.com/v1/payment_intents \
  -H "Stripe-Version: 2026-09-30.preview" \
  -d amount=1000 -d currency=usd \
  -d "payment_method_data[shared_payment_granted_token]={{SHARED_PAYMENT_TOKEN_ID}}" \
  -d confirm=true
```

- Con otro procesador: `POST /v1/shared_payment/granted_tokens/{id}/resolve` devuelve credenciales de red; `payment_method_details.card.credentials.type` ∈ `fpan | agentic_token | dpan`. Un SPT se resuelve **una sola vez**. Evento: `shared_payment.granted_token.deactivated`.
- Stripe "might use tokens issued through network programs such as **Mastercard's Agent Pay, Visa's Intelligent Commerce, and American Express ACE Kit** on your behalf".
- **Disponibilidad**: EE. UU., Canadá y países europeos seleccionados (lista de 34 códigos: AT, BE, BG, CA, CH, CY, CZ, DE, DK, EE, ES, FI, FR, GB, GI, GR, HR, HU, IE, IT, LI, LT, LU, LV, MT, NL, NO, PL, PT, RO, SE, SI, SK, US). **No incluye ningún país de América Latina (ni Chile).**

### Quién lo soporta y dónde quedó "Instant Checkout"
- **29-sep-2025**: OpenAI lanza Instant Checkout en ChatGPT sobre ACP (vendedores de Etsy en EE. UU., compra de un solo ítem). — https://openai.com/index/buy-it-in-chatgpt/ (no abierto en esta sesión; fecha y alcance por resumen de buscador) (no verificado).
- **24-mar-2026**: OpenAI publica "Powering Product Discovery in ChatGPT": "the initial version of Instant Checkout did not offer the level of flexibility that we aspire to provide", "we're allowing merchants to use their own checkout experiences while we focus our efforts on product discovery"; "we're extending ACP to be the connective layer between merchants and users throughout discovery"; "Through ACP, merchants share product feeds and promotions". Integrados para descubrimiento: Target, Sephora, Nordstrom, Lowe's, Best Buy, The Home Depot, Wayfair; Shopify vía Shopify Catalog; Walmart con app propia dentro de ChatGPT. — https://openai.com/index/powering-product-discovery-in-chatgpt/ (24-mar-2026).
- TechCrunch (24-mar-2026): un portavoz dijo que Instant Checkout queda "deprioritized as a standalone feature". — https://techcrunch.com/2026/03/24/openais-plans-to-make-chatgpt-more-like-amazon-arent-going-so-well
- Walmart reportó conversión ~3× menor en el checkout dentro de ChatGPT que al derivar a su sitio (Daniel Danker a Wired; límite de un ítem por compra) y terminó su piloto de Instant Checkout. — eMarketer / The Paypers / Retail Dive, marzo 2026 (no verificado en fuente primaria).
- **13-nov-2026**: OpenAI lanza **ChatGPT Wallet**: "the first wallet that lets agents pay without access to users' actual card details"; tras aprobar el usuario (Face ID / huella) "the payment network provides a payment token"; "Wallet's payment tokens work with existing checkout flows". Socios: American Express, Chase, Mastercard, Visa; PSP Adyen, Checkout.com, Stripe; antifraude Forter, Riskified, Sardine, Signifyd. Disponible primero en "dots" (los agentes siempre activos de ChatGPT) para suscriptores **Pro, 18+, EE. UU., tarjetas emitidas en EE. UU.** La delegación total (límites, categorías, periodos) se anuncia como futura. — https://openai.com/index/introducing-chatgpt-wallet/ (13-nov-2026).
- **Documentación de comercio de OpenAI a dic-2026** (https://developers.openai.com/commerce/ y export https://developers.openai.com/commerce/llms-full.txt; sin fecha visible, consultado 2026-12-20): el recorrido recomendado es (1) **product feeds** vía Business Hub, (2) **permitir el navegador en la nube** de ChatGPT, (3) **aceptar ChatGPT Wallet** en tu checkout web existente ("No Wallet-specific integration is required"), (4) **construir un plugin** (servidor MCP + skills), (5) **Sign in with ChatGPT**, (6) reclamar tu Business Profile. **El export completo no contiene las cadenas "Agentic Commerce Protocol" ni "Instant Checkout"** (grep = 0 coincidencias).
  - El comercio recibe un **network token**, no el PAN: "You receive a network token instead. Use the Payment Account Reference (PAR)…"; el consentimiento es por transacción ("Don't reuse or save that payment credential").
  - Feed: campos `item_id`, `is_eligible_search`, `is_eligible_checkout`, `seller_privacy_policy`, `seller_tos`, `return_deadline_in_days`; "Checkout requires a separately enabled integration. Setting an eligibility flag does not complete checkout onboarding." Entrega por carga manual, URL HTTPS o SFTP.
  - Plugin de comercio: tools ilustrativas `create_checkout` / `get_checkout` / `update_checkout`; devolver siempre `continue_url` para traspaso al navegador; descubrimiento y carrito deben funcionar en **modo invitado**.
- Otros adoptantes de ACP: Stripe (endpoints ACP gestionados y "Stripe-managed checkout for agent purchases", https://docs.stripe.com/agentic-commerce/sellers/use-cases/retail); Visa Intelligent Commerce Connect lo lista entre los protocolos soportados (§5); Meta como co-mantenedor.

---

## 2. Agent Payments Protocol (AP2)

- **Qué es**: protocolo abierto para **asegurar** pagos hechos por agentes mediante *mandatos* firmados; "AP2 operates as a security feature within a Commerce Protocol" — el catálogo y el checkout quedan fuera de su alcance; "designed explicitly to be compatible with the Universal Commerce Protocol (UCP)". Disponible como extensión de **A2A** y de **UCP**. — https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md y https://ap2-protocol.org/ (consultado 2026-12-20).
- **Versión**: **v0.2.0, publicada 2026-04-28** ("second release of AP2. It focuses on providing Human Not Present flows"); v0.1.0 fue del **2025-09-16**. Apache 2.0. Repo con 3.305 estrellas; último push 2026-06-17. — https://github.com/google-agentic-commerce/AP2/blob/main/CHANGELOG.md
- **Gobernanza**: el **28-abr-2026** Google anunció "we're donating the Agent Payments Protocol (AP2) to the **FIDO Alliance**". — https://blog.google/products-and-platforms/platforms/google-pay/agent-payments-protocol-fido-alliance/ (28-abr-2026).
  - FIDO creó el **Agentic Authentication Technical Working Group** (presidido por miembros de CVS Health, Google y OpenAI; vicepresidencias de Amazon, Google y Okta) y encargó la parte de pagos a su **Payments Technical Working Group** (presidido por Mastercard y Visa). Mastercard aportó **Verifiable Intent** ("co-developed with Google and designed to work with AP2"). Apoyos citados: 1Password, American Express, Dashlane, Egis, Google, LastPass, Mastercard, OneSpan, PayPal, Prove, Thales, Visa. Sin calendario de publicación. — https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/ (28-abr-2026).
  - No encontré ningún borrador publicado por FIDO entre abril y diciembre de 2026.
- **Mandatos en v0.2: son dos, cada uno con estado abierto/cerrado** (ya no "Intent / Cart / Payment"; esas cadenas no aparecen en la spec v0.2):
  - **Checkout Mandate** — prueba para el **comercio** de que el agente está autorizado a comprar ese checkout. `vct`: `mandate.checkout.1` (cerrado) / `mandate.checkout.open.1` (abierto). Se ata al checkout con `checkout_hash` sobre `checkout_jwt` (JWT firmado por el comercio).
  - **Payment Mandate** — prueba para el **proveedor de credenciales, la red y el procesador** de que el agente puede pagar ese checkout. `vct`: `mandate.payment.1` / `mandate.payment.open.1`.
  - Cada uno genera un **Receipt** firmado (Checkout Receipt, Payment Receipt).
- **Formato**: **SD-JWT** (divulgación selectiva); la spec admite otros formatos de credencial verificable.
- **Cinco roles**: **Shopping Agent (SA)**, **Credential Provider (CP)**, **Merchant (M)**, **Merchant Payment Processor (MPP)** — ojo, misma sigla que el Machine Payments Protocol —, **Trusted Surface (TS)** (la UI de confianza donde el usuario consiente y firma).
- **Dos modos**:
  - **Human Present (Direct)**: el usuario ve el checkout cerrado y lo firma.
  - **Human Not Present (Autonomous)**: el usuario firma mandatos **abiertos** con *constraints*; el agente firma después los cerrados con su propia clave (ligada vía `cnf`). Los verificadores **siempre** reciben mandatos cerrados.
- **Constraints** del Payment Mandate abierto: `payment.agent_recurrence`, `payment.allowed_payees`, allowed payment instruments, allowed PISPs, `payment.amount_range`, budget, `payment.reference`, execution date. Del Checkout Mandate: allowed merchants, line items.
- Fragmento real (Open Payment Mandate decodificado, https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/payment_mandate.md):

```json
{
  "vct": "mandate.payment.open.1",
  "constraints": [
    { "type": "payment.amount_range", "currency": "USD", "max": 20000, "min": 0 },
    { "type": "payment.allowed_payees", "allowed": [ { "...": "oEH7i1gyb-zn6awwjy57LvzxkQDfD-8tvlC2XuIkgOA" } ] },
    { "type": "payment.reference", "conditional_transaction_id": "FzLoxbbtgQGYZxoSM2NJYJtkFTSsdfUBoVEQ12k7JN8" }
  ],
  "cnf": { "jwk": { "crv": "P-256", "kty": "EC", "x": "…", "y": "…" } },
  "iat": 1777342357,
  "exp": 1777345957
}
```

- **Disputas**: los mandatos + recibos "provide a non-repudiable picture of the transaction", pero "specific details of how this is used for dispute resolution, retention, and retrieval requirements are outside the scope".
- **Relación con MCP/A2A**: la portada lo resume así — construir con ADK (o cualquier framework), equipar con MCP, colaborar vía A2A y "use AP2 to secure payments".
- **Adopción en producto**: en Google I/O (19-may-2026) Google dijo que AP2 llega a sus productos "in the coming months", empezando por **Gemini Spark**. — https://blog.google/products-and-platforms/products/shopping/google-shopping-cart/ (19-may-2026).

---

## 3. Universal Commerce Protocol (UCP)

- **Qué es**: "An open standard enabling interoperability between various commerce entities"; lenguaje común entre **plataformas** (agentes/apps), **negocios**, **PSP** y **Credential Providers**. Apache 2.0. — https://github.com/Universal-Commerce-Protocol/ucp (3.563 estrellas; push 2026-12-19) y https://ucp.dev.
- **Versiones** (por fecha): `v2026-01-11` (lanzamiento), `v2026-01-23`, `v2026-04-08`, **`v2026-08-25` (última)**. — https://github.com/Universal-Commerce-Protocol/ucp/releases
  - `2026-04-08`: capability **Cart**, **Catalog Search + Lookup**, firma de peticiones/respuestas, señales de autorización y abuso, contrato de errores, Embedded Checkout Protocol ampliado.
  - `2026-08-25`: primitiva **`actions[]`**, **3DS2** agnóstico de proveedor, `$requestConstraints`, **Payment Terms** (diferidos, depósitos, cuotas), **Split Payments**, búsqueda de **ubicaciones** y cantidades fraccionarias (supermercado), versionado independiente por capability, extensión de **loyalty**, refactor multivertical.
  - Borradores posteriores: **Lodging Booking** `dev.ucp.lodging.booking` (25-sep-2026) y **Food Checkout** `dev.ucp.food.checkout` + `dev.ucp.food.fulfillment` + `dev.ucp.food.tip` (12-nov-2026). — https://github.com/Universal-Commerce-Protocol/ucp/blob/main/docs/documentation/announcements.md
- **Capabilities y extensiones** (nombres en DNS inverso; `dev.ucp.*` reservado al órgano de gobierno): `dev.ucp.shopping.checkout`, `dev.ucp.shopping.cart`, `dev.ucp.shopping.order`, `dev.ucp.common.identity_linking` (OAuth 2.0); extensiones `dev.ucp.shopping.fulfillment`, `dev.ucp.shopping.discount`; además catálogo, ubicación, permalink, loyalty, buyer consent, return policy, autenticación de pago, AP2 mandates. — https://ucp.dev/latest/specification/overview/
- **Descubrimiento**: el negocio publica su perfil en **`/.well-known/ucp`**; la plataforma anuncia el suyo con la cabecera **`UCP-Agent: profile="https://platform.example/profile"`**. Onboarding "permissionless" (cada parte verifica las claves publicadas de la otra).
- **Cuatro transportes** declarados en el perfil: `rest` (OpenAPI), `mcp` (OpenRPC), `a2a` (Agent Card), `embedded` (checkout embebido). Extracto real del perfil de negocio (`{{ ucp_version }}` es el marcador de la plantilla de docs = `2026-08-25`):

```json
{
  "ucp": {
    "version": "{{ ucp_version }}",
    "services": {
      "dev.ucp.shopping": [
        { "transport": "rest", "endpoint": "https://business.example.com/ucp/v1" },
        { "transport": "mcp",  "endpoint": "https://business.example.com/ucp/mcp" },
        { "transport": "a2a",  "endpoint": "https://business.example.com/.well-known/agent-card.json" },
        { "transport": "embedded" }
      ]
    },
    "capabilities": {
      "dev.ucp.shopping.checkout": [ { "version": "{{ ucp_version }}" } ],
      "dev.ucp.shopping.fulfillment": [ { "version": "{{ ucp_version }}", "extends": "dev.ucp.shopping.checkout" } ]
    }
  }
}
```

- **Checkout REST** (https://github.com/Universal-Commerce-Protocol/ucp/blob/main/docs/specification/shopping/checkout/rest.md): `POST /checkout-sessions`, `GET /checkout-sessions/{id}`, `PUT /checkout-sessions/{id}`, `POST /checkout-sessions/{id}/complete`, `POST /checkout-sessions/{id}/cancel`. (Nótese: guion y `PUT`; ACP usa `checkout_sessions` y `POST` para actualizar.)
- **Checkout MCP**: tools `create_checkout`, `get_checkout`, `update_checkout`, `complete_checkout`, `cancel_checkout`.
- **Firma**: HTTP Message Signatures (RFC 9421) con claves en `keys[]` del perfil (JWK; EC P-256/P-384 u OKP Ed25519); interoperable con Web Bot Auth vía `Signature-Agent`. Ejemplo de la spec:

```http
POST /checkout-sessions HTTP/1.1
Host: merchant.example.com
UCP-Agent: profile="https://platform.example/.well-known/ucp"
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
Content-Digest: sha-256=:X48E9q...:
Signature-Input: sig1=("@method" "@authority" "@path" "ucp-agent" "idempotency-key" "content-digest" "content-type");keyid="platform-2025"
Signature: sig1=:6G4i8TS6oUkGrx8KnCFUpsSPwd74...:

{"line_items":[{"item":{"id":"item_123"},"quantity":2}]}
```

- **Pagos**: *payment handlers* declarados en el perfil (`com.google.pay`, `dev.shopify.shop_pay`, handler de Stripe…); el negocio sigue siendo **merchant of record**.
- **Relación con AP2**: extensión "AP2 mandates". El negocio devuelve un `checkoutSignature` (JWT separado) y la plataforma envía **CheckoutMandate** + **PaymentMandate** (SD-JWT-VC) al completar; el negocio verifica el primero y el procesador el segundo. — https://ucp.dev/documentation/ucp-and-ap2/
- **Gobernanza** (no es una fundación): **Governing Council** con Google y Shopify como miembros permanentes; **Stripe se sumó el 28-abr-2026**; "Google holds proxy vote for all open seats until Dec 2028". Consejos técnicos por dominio: Shopping (Google, Shopify, Etsy, Meta, **Amazon**, Target, Stripe, Salesforce, Wayfair, Microsoft), Food (DoorDash, Google, Square, Toast, Uber Eats), Lodging (Amadeus, Booking.com, Expedia, Google, Hilton, Marriott, Trip.com), Payments (Adyen, Ant International, Coinbase, Global Payments, Google, PayPal, Shopify, Stripe; formado el 2-sep-2026). Nominaciones abiertas (13-nov-2026) para consejos de **B2B Procurement** y **Local Services**. — https://github.com/Universal-Commerce-Protocol/.github/blob/main/GOVERNANCE.md, `MAINTAINERS.md` y announcements.
- **Hoja de ruta**: "phased rollout across markets, including India, Asia Pacific, **Latin America**, and others"; loyalty, cross-sell, BOPIS. — https://github.com/Universal-Commerce-Protocol/ucp/blob/main/docs/documentation/roadmap.md
- **Adopción en superficies**:
  - Google (10-dic-2026): checkout UCP ya en la app Gemini, AI Mode y listados orgánicos de Search; **GA en YouTube Ads (EE. UU.)**; onboarding vía BigCommerce, Salesforce, Stripe y Shopify (PayPal y WooCommerce "in the near future"); Shopify lo abre a todos los comercios elegibles de **EE. UU., Canadá y Australia**; "hundreds of thousands of brands". — https://blog.google/products-and-platforms/products/shopping/ucp-checkout-expansion/
  - **Universal Cart** (Google I/O, 19-may-2026): carrito transversal a Search, Gemini, YouTube y Gmail, sobre Google Wallet; UCP para el checkout. — https://blog.google/products-and-platforms/products/shopping/google-shopping-cart/
  - Google for merchants: integración **nativa** (por defecto) o **embebida** (iframe, solo comercios aprobados); se parte del feed de Merchant Center; listas de espera para Lodging y Food. — https://developers.google.com/merchant/ucp
  - **Microsoft Copilot Checkout** exige cuenta de Microsoft Merchant Center y **feed compatible con UCP** (§7).
  - Stripe: "Stripe is a member of the UCP Tech Council"; ofrece el **Stripe Payments handler** para UCP. — https://docs.stripe.com/agentic-commerce/protocols/ucp

---

## 4. x402 y Machine Payments Protocol (pagos por HTTP 402)

### x402
- **Qué es**: "an open standard for internet native payments"; revive el código **HTTP 402 Payment Required**. Repo canónico ahora **`x402-foundation/x402`** (6.876 estrellas; push 2026-12-18). — https://github.com/x402-foundation/x402
- **Versión**: **Protocol Version 2** (historial de la spec: v0.1 2025-08-29, v0.2 2025-10-03, **v2.0 2025-12-09**: redes en formato CAIP-2, extensiones, `PaymentRequired`/`PaymentPayload` reestructurados). — https://github.com/x402-foundation/x402/blob/main/specs/x402-specification-v2.md
- **Flujo**: (1) el cliente pide el recurso; (2) el servidor responde 402 con los requisitos; (3) el cliente reintenta con una autorización de pago firmada; (4) el servidor verifica y liquida.
- **Cabeceras HTTP v2** (base64 de JSON): `PAYMENT-REQUIRED` (servidor→cliente), `PAYMENT-SIGNATURE` (cliente→servidor), `PAYMENT-RESPONSE` (servidor→cliente). En v1 eran `X-PAYMENT` / `X-PAYMENT-RESPONSE`. — https://github.com/x402-foundation/x402/blob/main/specs/transports-v2/http.md
- Objeto `PaymentRequired` (de la spec):

```json
{
  "x402Version": 2,
  "error": "PAYMENT-SIGNATURE header is required",
  "resource": { "url": "https://api.example.com/premium-data", "mimeType": "application/json" },
  "accepts": [
    {
      "scheme": "exact",
      "network": "eip155:84532",
      "amount": "10000",
      "asset": "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
      "payTo": "0x209693Bc6afc0C5328bA36FaF03C514EF312287C",
      "maxTimeoutSeconds": 60,
      "extra": { "name": "USDC", "version": "2" }
    }
  ]
}
```

- **Esquemas**: `exact`, `upto` (tope, para precio variable/por inferencia), `batch-settlement`, `auth-capture`. Flujos: `authorization` (por defecto: verificar → recurso → liquidar), `upfront`, `escrow`.
- **Facilitador** (servicio que verifica y liquida on-chain; no puede mover fondos fuera de lo firmado): `POST /verify`, `POST /settle`, `GET /supported`. Descubrimiento ("Bazaar"): `GET /discovery/resources`, `GET /discovery/search`.
- **Transportes**: HTTP, **MCP** y **A2A** (`specs/transports-v2/`). Redes: EVM, Solana, y bindings para Stellar, Sui, Aptos, NEAR, TON, XRPL, Hedera, Lightning, entre otras.
- **Gobernanza**: Linux Foundation anunció la **x402 Foundation** en abril de 2026 y su **lanzamiento operativo el 14-jul-2026**, con la contribución de Coinbase completada. Miembros *Premier*: Adyen, **AWS**, **American Express**, Circle, **Cloudflare**, Coinbase, Fiserv, **Google**, **Mastercard**, Monad Foundation, MoonPay, Ripple, **Shopify**, Solana Foundation, Stellar Development Foundation, **Stripe**, **Visa**; más miembros General y Associate (~40 en total). — https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications (14-jul-2026).
- **Uso real** (CoinDesk, 11-dic-2026): T3-2026 → 68,3 M de transacciones de agentes on-chain por **US$3,7 M** acumulados (~5 centavos c/u); volumen diario x402 ~US$123k–247k; USDC = 99,6 % de los pagos x402 de agentes (Circle); Coinbase estimó 25–30 % de transacciones "gamed"; TRM Labs: solo 0,6–7,5 % es comercio real de agentes.

### Machine Payments Protocol (MPP)
- **Existe**: lanzado el **18-mar-2026**, co-autoría de **Stripe y Tempo**; "an open standard, internet-native way for agents to pay". Primeros usuarios: Browserbase, Parallel Web Systems, PostalForm, Prospect Butcher Co., Stripe Climate. — https://stripe.com/blog/machine-payments-protocol (18-mar-2026).
- Base: esquema de autenticación HTTP **"Payment"** como borradores IETF: `draft-httpauth-payment-01`, intents `charge`, `session`, `subscription`, `draft-payment-discovery-01`, `draft-payment-transport-mcp-00`. Métodos con spec propia: Card, Stripe, Tempo, Solana, EVM, Lightning, Stellar, XRPL, Hedera, USDC, NEAR Intents. — https://paymentauth.org/ (consultado 2026-12-20).
- Flujo **Challenge → Credential → Receipt** sobre 402; cabeceras `WWW-Authenticate: Payment` y `Authorization: Payment`. — https://developers.cloudflare.com/agents/agentic-payments/ y https://mpp.dev/overview
- En Stripe: tarjetas vía **SPT** (mínimo 0,50 USD) y stablecoins (mínimo 0,01 USDC); tabla de redes: MPP/Tempo/USDC.e, MPP/Solana/USDC, **x402/Base/USDC**. SDK `mppx`; validador `npx mppx@latest validate <url>`. Stablecoins disponibles en EE. UU. (excepto Nueva York) y, bajo solicitud, 30+ países. — https://docs.stripe.com/payments/machine y https://docs.stripe.com/payments/machine/mpp
- **Visa** publicó el mismo 18-mar-2026 una especificación de tarjetas para MPP y el SDK `mpp-card` ("No browser. No checkout redirect."), apoyada en Visa Intelligent Commerce y TAP. — https://corporate.visa.com/en/sites/visa-perspectives/innovation/visa-card-specification-sdk-for-machine-payments-protocol.html
- **x402 vs MPP**: ambos usan 402; x402 nació cripto-nativo y es de fundación neutral; MPP nace con tarjetas + stablecoins y vive como borradores IETF de Stripe/Tempo. Cloudflare afirma que los clientes MPP pueden consumir servicios x402; Stripe y AWS soportan ambos.

---

## 5. Redes de tarjetas, PayPal y reconocimiento del agente

### Cómo reconoce un comercio a un agente legítimo
- **Web Bot Auth** = borrador IETF **`draft-ietf-webbotauth-httpsig-protocol-01`** ("HTTP Message Signatures for automated traffic"), 29-oct-2026, autores T. Meunier (Cloudflare) y S. Major (Google), Standards Track, **aún no es RFC**. — https://www.ietf.org/archive/id/draft-ietf-webbotauth-httpsig-protocol-01.html
  - Se apoya en RFC 9421. Parámetros obligatorios: `created`, `expires`, `keyid` (thumbprint JWK), `tag="web-bot-auth"`; debe cubrir `@authority` o `@target-uri` y la cabecera `Signature-Agent`.
  - Directorio de claves (JWKS): `/.well-known/http-message-signatures-directory`.
  - Una firma válida **no** prueba quién opera el agente ni que esté autorizado: eso queda a la política del sitio.

```http
GET /path/to/resource HTTP/1.1
Host: origin.example.com
Signature: sig=abc==
Signature-Input: sig=("@authority" "signature-agent";key="sig");created=1700000000;expires=1700011111;keyid="ba3e64==";tag="web-bot-auth"
Signature-Agent: sig="https://signer.example.com"
```

- **ChatGPT**: sus peticiones de navegador en la nube llevan `Signature`, `Signature-Input` y `Signature-Agent: "https://chatgpt.com"`; claves en https://chatgpt.com/.well-known/http-message-signatures-directory. "Akamai, Cloudflare, HUMAN, and Vercel verify ChatGPT request signatures automatically." — https://developers.openai.com/commerce/llms-full.txt
- **`User-Signals`** (borrador IETF `draft-panero-httpbis-user-signals-00`): el agente reenvía, con consentimiento, señales del usuario real para que el antifraude no rechace la compra. Parámetros `asn`, `ip-country`, `ip-prefix`, `user-agent` (+ propuestos `ip`, `locale`, `tz`). Ejemplo: `User-Signals: asn=64496, ip-prefix="192.0.2.0/24", user-agent="Example/130"`. Hay que autenticar al agente y comprobar que la firma cubre `user-signals`. — misma fuente de OpenAI.
- **Stripe Radar**: atributo de regla **`is_agent_initiated`**; tres familias de señales: credencial agéntica (SPT, tarjeta emitida para agentes, token agéntico de red), señales de navegador, identidad presentada por el agente (Web Bot Auth). — https://docs.stripe.com/agentic-commerce/concepts/agent-identification

### Visa
- **Trusted Agent Protocol (TAP)**: firma criptográfica basada en RFC 9421 con la que el agente prueba identidad e intención (navegar o pagar), ligada al dominio del comercio; puede pasar identificadores consentidos (PAR, email, teléfono). Repo de ejemplo sin cambios desde 2025-10-28. — https://github.com/visa/trusted-agent-protocol y https://developer.visa.com/capabilities/trusted-agent-protocol/overview
- **Visa Intelligent Commerce Connect** (8-abr-2026): "a network, protocol, and token vault-agnostic 'on ramp' to agentic commerce"; soporta **Trusted Agent Protocol, MPP, ACP y UCP**; permite pagar con tarjetas Visa y no-Visa; en piloto (Aldar, AWS, Diddo, Highnote, Mesh, Payabli, Sumvin). — https://investor.visa.com/news/news-details/2026/Visa-Opens-the-Door-to-AI-Driven-Shopping-for-Businesses-Worldwide/default.aspx
- **Visa Agentic Ready**: programa de preparación; fase 1 (emisores) en América Latina y el Caribe desde abril de 2026; ver Chile en §8.

### Mastercard
- **Agent Pay** con **Agentic Tokens** (tokens de red dinámicos ligados al agente y al consentimiento). Sus páginas devolvieron HTTP 403 a la herramienta, así que lo siguiente es de buscador/prensa (no verificado): despliegue en América Latina anunciado el 3-dic-2025; transacciones reales en la región en marzo de 2026 con 17 procesadores y emisores; habilitadores como Getnet, Evertec, Yuno, Davivienda, MagaluPay.
- **Verifiable Intent**: aportado a FIDO Alliance junto a AP2 — verificado en https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/ (28-abr-2026); Google lo describe como "a tamper-proof log of user-authorized agent actions".

### American Express
- **ACE (Agentic Commerce Experiences) developer kit**, cinco servicios: **Identify** (registro de agentes), **Activate** (habilitar cuenta), **Contextualize** (Intent Intelligence), **Fulfill** (credenciales tokenizadas), **Enhance** (contexto del carrito). Specs de Activate/Contextualize/Fulfill disponibles desde el 14-abr-2026; Identify y Enhance "still under development".
- **Agent Purchase Protection** (solo EE. UU.): si un agente **registrado** compra algo que se desvía de la intención autenticada del titular, Amex respalda; se puede negar si la intención era subjetiva ("best", "really nice"). — https://www.americanexpress.com/en-us/company/agentic-commerce/ (consultado 2026-12-20).

### PayPal
- **Agent Ready** (aceptar pagos desde asistentes de IA con cambios mínimos) y **Store Sync** (catálogo descubrible por agentes; hoy bienes físicos a clientes de EE. UU. en USD). Acceso por formulario; integraciones con Wix, BigCommerce/Feedonomics y Shopware. — https://developer.paypal.com/agentic-commerce-services/about y https://developer.paypal.com/docsai/growth/agentic-commerce/store-sync/overview ("Last updated: October 14, 2026").
- PayPal está en el Payments Tech Council de UCP y entre los apoyos de FIDO (fuentes en §2 y §3).

---

## 6. Otros actores

- **Stripe** (https://docs.stripe.com/agentic-commerce, consultado 2026-12-20): para vendedores — catálogo + "Stripe-managed checkout for agent purchases" (EE. UU., Canadá y Europa seleccionada), hooks, checkout UCP propio con Stripe Payments handler, y *machine payments* (MPP/x402). Para constructores de agentes — **Link Agent Wallet**, checkout embebido, **WebMCP** en las UIs de pago, **Stripe Issuing for agents**. CLI `stripe agent setup`; `link-cli` (`npx @stripe/link-cli spend-request create … --credential-type shared_payment_token`).
- **Shopify**: **Agentic Storefronts** — "your products show up instantly in ChatGPT, Gemini, and more"; canales ChatGPT, Gemini, Google AI Mode, Microsoft Copilot, Meta; "enabled automatically for eligible stores"; las ventas pasan por Shopify Checkout. — https://shopify.com/agentic-storefronts
  - Para desarrolladores de agentes (https://shopify.dev/docs/agents): **Shop MCP** (servidor MCP alojado: búsqueda, carritos, checkout, Shop Pay, historial, comisión; sin API key), **Global Catalog** (MCP de descubrimiento entre comercios), **Storefront Catalog** (MCP por tienda), **Catalog API**. Completar el checkout usando UCP directamente dentro de un agente **requiere permiso de Shopify**.
- **Amazon**: jardín cerrado en su tienda, pero dentro de los estándares.
  - Verificado: tiene asiento en el **Shopping Tech Council de UCP**, vicepresidencia en el grupo de FIDO, y AWS es miembro Premier de la x402 Foundation (fuentes en §2–§4).
  - (no verificado, prensa): **Alexa for Shopping** (13-may-2026) absorbió a Rufus e incluye "Auto-Buy"; **Buy for Me** compra en sitios de terceros identificándose y con opt-out para marcas; AWS vende **Agentic Shopping Assistant** a otros retailers; Amazon **bloqueó al agente Muse de Meta** (~20-sep-2026, Axios https://www.axios.com/2026/09/21/amazon-meta-muse-ai-agentic-shopping) y obtuvo una medida cautelar contra Perplexity (9-mar-2026); su Business Solutions Agreement incluye una "Agent Policy" desde el 4-mar-2026.
- **Walmart**: app propia dentro de ChatGPT con vinculación de cuenta, loyalty y pagos de Walmart (OpenAI, 24-mar-2026); entre los socios de Universal Cart de Google (19-may-2026).
- **Microsoft Copilot Checkout** (lanzado en enero de 2026): disponible en Copilot.com y la app móvil, **solo comercios en inglés que venden a compradores de EE. UU. en USD**; Shopify se inscribe automáticamente; Stripe aporta Agentic Commerce Suite + SPT; un PSP por comercio; el comercio es merchant of record. — https://about.ads.microsoft.com/en/solutions/technology/agentic-commerce (sin fecha visible).
- **Anthropic**: repo **`anthropics/commerce-agents`** — "Reference blueprint for building shopping and merchant agents with Claude" (agente de compras + agente de comerciante; Messages API, Claude Agent SDK y Managed Agents; verticales retail, travel, telecom, entertainment). **No ejecuta pagos**: "`checkout` renders the cart for the host to complete". — https://github.com/anthropics/commerce-agents (push 2026-12-11).
- **Skyfire / KYA** (no verificado, solo buscador): **KYAPay**, protocolo abierto (junio de 2025) con identidad "Know Your Agent" como JWT firmado con datos verificados del dueño del agente; demo con Visa Intelligent Commerce (dic-2025).
- **Meta**: co-mantenedor de ACP y miembro del Shopping TC de UCP (verificado). Su agente de compras "Muse" generó ~7 de cada 10 pedidos de agentes en la muestra de Accertify citada por CoinDesk (no verificado).

## 7. Piezas en plataformas cloud

- **AWS — Amazon Bedrock AgentCore payments**: *preview* el **7-may-2026** (con Coinbase y Stripe; x402; billeteras Coinbase CDP y Stripe Privy; límites por sesión; servidor MCP "x402 Bazaar" con 10.000+ endpoints vía AgentCore Gateway; regiones N. Virginia, Oregón, Fráncfort, Sídney) — https://aws.amazon.com/about-aws/whats-new/2026/04/amazon-bedrock-agentcore-payments-preview. **GA el 18-ago-2026**: añade **MPP**, esquema x402 `upto`, límites aplicados en la capa de infraestructura, Quick Create de credenciales Coinbase — https://aws.amazon.com/about-aws/whats-new/2026/08/bedrock-agentcore-payments-ga/. Alcance: pagar APIs/MCP/contenido, no checkout retail.
- **Google**: UCP + Google Pay en Gemini, AI Mode, Search y YouTube Ads; Universal Cart; AP2 anunciado para Gemini Spark (§2, §3).
- **Microsoft**: Copilot Checkout (§6).
- **Cloudflare**: docs de *agentic payments* con x402 y MPP; helpers del Agents SDK `withX402`, `paidTool` (servidores MCP), `withX402Client` (cliente, con aprobación humana opcional), middleware `x402-hono`, Worker `mpp-proxy`, y **Pay Per Crawl**. — https://developers.cloudflare.com/agents/agentic-payments/
- **Vercel**: verifica automáticamente las firmas de ChatGPT (fuente OpenAI, §5). Soporte de x402 y BotID: solo vi agregadores (no verificado).

## 8. América Latina y Chile

- **Visa + Transbank (15-dic-2026)**: Visa amplía **Agentic Ready** en Chile mediante alianza con Transbank; segunda etapa centrada en la **aceptación** (comercios y proveedores de pago): evaluar sistemas, probar transacciones iniciadas por agentes en entornos reales, tokenización y autenticación. Más de 55 entidades de 14 mercados desde la primera fase (abril 2026). Cita de Sergio Ávila, gerente general de Transbank: "innovar con confianza, seguridad y siempre con la decisión final en manos del cliente". — https://chocale.cl/2026/12/visa-y-transbank-preparar-a-los-comercios-para-los-pagos-agenticos/ (prensa; comunicado original no localizado).
- **Mastercard en Chile (4-sep-2026)**: "seis bancos presentes en el país ya realizaron transacciones reales" con Agent Pay; Thiago Dias, Country Manager: "Nuestros emisores ya están habilitados con tecnología de tokens agénticos". No se nombran bancos ni comercios. — https://www.itsitio.com/ch/inteligencia-artificial/mastercard-prueba-en-chile-una-nueva-era-de-pagos-agentes-de-ia-que-pueden-comprar-por-el-usuario/ (prensa).
- **Estado local (Emol, 27-may-2026)**: George Lever (CCS) lo califica de "aún es incipiente"; CyberDay 2026 (1–3 jun) estrenó "Cyber AI", un agente conversacional. — https://www.emol.com/noticias/Economia/2026/05/27/1201063/comercio-agentico-chile-ia.html
- **Mercado Pago (24-sep-2026)**: **Commerce Agents Checkout**, biblioteca Python open source en beta (`mercadopago-commerce-agents-checkout` 0.1.0), que añade un `checkout_handoff` a **Checkout Pro**: el backend valida el carrito contra el catálogo de confianza y devuelve una URL de pago; "sin dar al modelo control sobre precios, credenciales o creación de pagos". Se enchufa al `StorefrontBackend` de `anthropics/commerce-agents`. Incluye plugin de Claude Code `mercadopago-commerce`. El artículo se publica en los sitios de AR, BR, MX, UY, CO, **CL** y PE, pero no declara países soportados. — https://www.mercadopago.com.co/developers/es/news/2026/09/30/Implement-payments-in-your-AI-agent-s-checkout y https://github.com/mercadopago/commerce-agents-checkout
- **Lo que NO llega a Chile hoy**: SPT de Stripe (sin países LatAm), ChatGPT Wallet (solo EE. UU.), checkout UCP en Google (EE. UU.; Canadá/Australia vía Shopify), Copilot Checkout (solo EE. UU.), Store Sync de PayPal (solo EE. UU.). No encontré anuncios de Falabella, Cencosud, Ripley ni Mercado Libre adoptando ACP/UCP.
- **Implicación para el retailer chileno del ejemplo**: lo accionable hoy es (a) feed de productos y datos estructurados, (b) no bloquear agentes firmados, (c) checkout web robusto que acepte network tokens, (d) un servidor MCP propio (carrito + handoff con `continue_url`), y (e) seguir los programas de Transbank/Visa/Mastercard; el checkout nativo dentro del agente aún no está disponible para el mercado local.

## 9. Cómo encajan (y dónde compiten)

- **ACP vs UCP**: compiten en la misma capa. Formas casi idénticas (sesión de checkout create/update/complete/cancel, carrito, feed/catálogo, pedidos por webhook, descubrimiento en `/.well-known/`, binding MCP). ACP nació ligado a ChatGPT + Stripe; UCP a Google + Shopify, con gobernanza más amplia, cuatro transportes y expansión a comida/hoteles/B2B. **Stripe, Meta, Shopify y Visa están en ambos lados.**
- **AP2 no compite con ACP/UCP**: es la capa de prueba de autorización, pensada para ir **dentro** de un protocolo de comercio (hoy con extensión formal solo en UCP y A2A).
- **SPT / tokens de red / ChatGPT Wallet** son la credencial de pago; ACP y UCP las transportan mediante *payment handlers*.
- **x402 y MPP** resuelven otro caso: que un agente pague **por llamada** una API, una herramienta MCP o un contenido, sin cuenta ni checkout. Compiten entre sí; no sirven (aún) para un carrito retail con despacho y devoluciones.
- **Web Bot Auth / TAP** son la capa de identidad del agente que todos los demás dan por supuesta.
- **Giro de 2026**: OpenAI pasó de "checkout dentro del chat vía ACP" a "el agente paga en **tu** checkout con un token de red (Wallet) o llama a **tu** servidor MCP (plugin)". La tendencia general es que el comercio conserva el checkout y la relación con el cliente.

## 10. Checklist práctico para un comercio "agent-ready"

1. **Catálogo legible por máquinas**: feed con IDs estables (`item_id`), precio, stock, variantes, imágenes, política de devoluciones, URLs de privacidad y términos; snapshots completos y frecuentes. El feed no confirma la compra: el precio y stock reales se revalidan al actuar.
2. **Términos decidibles**: total "all-in" (envío, impuestos), plazo de devolución y condiciones publicados sin ambigüedad. En un benchmark de 330 comercios, solo 18 tenían un total final decidible. — arXiv 2610.17378 (12-oct-2026), https://arxiv.org/abs/2610.17378
3. **No bloquear agentes legítimos**: revisar WAF/CDN; verificar Web Bot Auth (`Signature`, `Signature-Input`, `Signature-Agent`) en lugar de confiar en User-Agent o IP. En ese mismo estudio, 105 de 555 sitios (18,9 %) eran ilegibles para los perfiles declarados de bot.
4. **Checkout como API**: sesiones idempotentes (`Idempotency-Key`), montos en unidad menor, estados claros, carrito y descubrimiento en modo invitado, y siempre un `continue_url` de traspaso al navegador.
5. **Exponer herramientas MCP** (búsqueda, carrito, checkout, pedidos) y/o un perfil `/.well-known/ucp` o `/.well-known/acp.json`, según los canales a los que se quiera llegar.
6. **Aceptar credenciales agénticas**: network tokens (guardar el PAR, no reutilizar la credencial), SPT donde exista, 3DS delegado.
7. **Fraude**: reglas específicas para tráfico de agentes (p. ej. `is_agent_initiated` en Radar), consumir `User-Signals` solo si la firma lo cubre, coordinar con el proveedor antifraude.
8. **Posventa**: webhooks de pedido, devoluciones y reembolsos por API; el comercio sigue siendo merchant of record y dueño del soporte.
9. **Evidencia**: registrar qué aprobó el usuario (mandato/recibo, token, sesión) para disputas.
10. **Higiene de contenido**: tratar como no confiable todo texto que llegue de terceros al agente propio (reseñas, descripciones de marketplace) y no meter instrucciones ocultas en fichas de producto.

## 11. Problemas abiertos

- **Responsabilidad y disputas**: no hay reglas de contracargo específicas y públicas para compras de agentes que haya podido verificar. AP2 deja la resolución de disputas fuera de alcance; Amex ofrece una protección propia, solo en EE. UU. y descrita como futura.
- **Antifraude contra agentes legítimos**: OpenAI reconoce que los sistemas de riesgo "can set off … by accident and cause purchases to fail"; de ahí `User-Signals` y Web Bot Auth, ambos aún borradores IETF.
- **Inyección de prompts en datos de producto/páginas**: las garantías criptográficas (mandatos) no cubren el razonamiento previo a la firma; hay literatura de 2026 sobre inyección indirecta contra agentes de compra (arXiv 2610.05266, 2612.05226; no leídos en detalle) (no verificado).
- **Conversión**: el checkout dentro del chat rindió peor que el sitio propio en el caso más citado (Walmart, ~3×) (no verificado en fuente primaria).
- **Acceso y jardines cerrados**: Amazon bloquea agentes de terceros en su tienda mientras participa en los estándares.
- **Fragmentación**: dos protocolos de comercio, dos de 402, tres programas de tokens de red, dos borradores de identidad; los intermediarios (Stripe, Visa Intelligent Commerce Connect, Shopify) se venden como capa de abstracción.
- **Cobertura geográfica**: casi todo el checkout agéntico real es solo EE. UU.
- **Volumen inflado en x402**: buena parte de las transacciones son pruebas o están "gamed" (CoinDesk).
- **Madurez**: ACP sigue en beta y sin release desde abril; AP2 es v0.2 y está en traspaso a FIDO sin borrador público.

## 12. Cronología 2025–2026

| Fecha | Hito | Fuente |
|---|---|---|
| may-2025 | Coinbase lanza x402 | (no verificado; buscador) |
| 2025-09-16 | Google publica AP2 v0.1.0 | CHANGELOG de AP2 |
| 2025-09-29 | ACP `2025-09-29` e Instant Checkout en ChatGPT | repo ACP; OpenAI (no abierto) |
| oct-2025 | Visa presenta Trusted Agent Protocol; PayPal anuncia servicios agénticos (28-oct) | (no verificado; Digital Commerce 360) |
| 2025-12-09 | x402 v2.0 | spec x402 |
| 2026-01-08 | Microsoft lanza Copilot Checkout | Axios (no verificado) |
| 2026-01-11 | UCP `v2026-01-11` (Google + Shopify) | releases de UCP |
| 2026-03-18 | Stripe + Tempo lanzan MPP; Visa publica spec de tarjetas para MPP | Stripe; Visa |
| 2026-03-24 | OpenAI desprioriza Instant Checkout; ACP pasa a descubrimiento | OpenAI |
| 2026-04-08 | UCP `v2026-04-08`; Visa Intelligent Commerce Connect | UCP; Visa |
| 2026-04-14 | Amex publica specs del ACE developer kit | Amex |
| 2026-04-17 | ACP `2026-04-17` (última estable) | repo ACP |
| 2026-04-28 | AP2 v0.2.0; Google dona AP2 y Mastercard Verifiable Intent a FIDO; Stripe entra al Governing Council de UCP | AP2; Google; FIDO; UCP |
| 2026-05-07 | AWS AgentCore payments (preview) | AWS |
| 2026-05-19 | Google I/O: Universal Cart; AP2 anunciado para Gemini Spark | Google |
| 2026-07-14 | x402 Foundation operativa en Linux Foundation | Linux Foundation |
| 2026-08-18 | AWS AgentCore payments GA (añade MPP) | AWS |
| 2026-08-25 | UCP `v2026-08-25` | UCP |
| 2026-09-04 | Mastercard: seis bancos en Chile con transacciones agénticas reales | itsitio (prensa) |
| 2026-09-24 | Mercado Pago Commerce Agents Checkout (beta) | Mercado Pago |
| 2026-09-25 | UCP Lodging Booking (borrador) | UCP |
| 2026-10-29 | Web Bot Auth: `draft-ietf-webbotauth-httpsig-protocol-01` | IETF |
| 2026-11-12 | UCP Food Checkout (borrador) | UCP |
| 2026-11-13 | OpenAI lanza ChatGPT Wallet | OpenAI |
| 2026-12-10 | Google: checkout UCP GA en YouTube Ads (EE. UU.) y más plataformas | Google |
| 2026-12-15 | Visa + Transbank: Agentic Ready en Chile (aceptación) | chocale.cl (prensa) |

---

## A confirmar

- **Nombres de mandatos de AP2 v0.1** ("Intent Mandate", "Cart Mandate", "Payment Mandate"): no los verifiqué en una fuente primaria; solo comprobé que la spec v0.2 define Checkout Mandate y Payment Mandate y que esas cadenas antiguas no aparecen. Si el artículo menciona los nombres antiguos, hacerlo como "terminología de v0.1" tras comprobarlo en el tag `v0.1.0`.
- **Estado exacto de Instant Checkout hoy**: OpenAI lo "despriorizó"; un portavoz dijo que seguía disponible dentro de apps. La documentación actual no lo menciona; no vi un anuncio formal de retirada. Tampoco pude confirmar si ChatGPT sigue usando ACP para la ingesta de feeds (la doc actual habla de Business Hub/SFTP sin nombrar ACP).
- **Borradores de FIDO** derivados de AP2 / Verifiable Intent: no encontré ninguno publicado; confirmar en fidoalliance.org.
- **Etiquetas de firma de Visa TAP** (p. ej. `agent-browser-auth`, `agent-payer-auth`) y su relación formal con Web Bot Auth: las páginas de Visa que abrí no las detallan.
- **Mastercard**: Agent Pay, Agentic Tokens, "Agent Pay Acceptance Framework" y los datos de LatAm vienen de prensa y buscador (sus páginas devolvieron 403).
- **Comunicados originales** de Visa/Transbank (15-dic-2026) y de Mastercard Chile (4-sep-2026): solo vi cobertura de prensa.
- **Fechas 2025**: lanzamiento de x402 (mayo de 2025), Visa TAP (¿14-oct-2025?), Mastercard Agent Pay (¿29-abr-2025?), PayPal (28-oct-2025), Copilot Checkout (8-ene-2026) — no confirmadas en fuente primaria.
- **Amazon**: Alexa for Shopping, Buy for Me, bloqueo a Muse, cautelar contra Perplexity y Agent Policy — todo de prensa.
- **Walmart**: la cifra "3× menor conversión" (Wired vía eMarketer) no la leí en origen.
- **Skyfire / KYAPay** y **Vercel** (x402, BotID): solo resultados de buscador.
- **Cifras de CoinDesk** (11-dic-2026): leídas en el artículo, que a su vez cita a DefiLlama, TRM Labs, Circle, Accertify y Coinbase; no fui a esas fuentes.
- **Regiones de AgentCore payments en GA** y precios: no listados en el anuncio.
- **Membresía total de la x402 Foundation**: el comunicado dice 40; la lista leída suma 39–40 según se cuente una entrada doble.
- **Encabezados exactos de MPP** (`Payment-Receipt`, parámetros del challenge): no abrí el borrador `draft-httpauth-payment-01`; solo confirmé `WWW-Authenticate: Payment` y `Authorization: Payment` en la doc de Cloudflare.
- **Disponibilidad de Mercado Pago Commerce Agents Checkout en Chile**: el artículo no lista países.

## Fuentes

**ACP / OpenAI / Stripe**
- https://github.com/agentic-commerce-protocol/agentic-commerce-protocol (README, `MAINTAINERS.md`, `docs/governance.md`, `changelog/2026-04-17.md`, `changelog/unreleased/`, `rfcs/rfc.agentic_checkout.md`, `rfcs/rfc.delegate_payment.md`, `rfcs/rfc.discovery.md`, `spec/2026-04-17/openapi/`)
- https://openai.com/index/powering-product-discovery-in-chatgpt/ (24-mar-2026)
- https://openai.com/index/introducing-chatgpt-wallet/ (13-nov-2026)
- https://developers.openai.com/commerce/ y https://developers.openai.com/commerce/llms-full.txt
- https://techcrunch.com/2026/03/24/openais-plans-to-make-chatgpt-more-like-amazon-arent-going-so-well (24-mar-2026)
- https://docs.stripe.com/agentic-commerce · https://docs.stripe.com/agentic-commerce/protocols/acp · https://docs.stripe.com/agentic-commerce/protocols/ucp · https://docs.stripe.com/agentic-commerce/concepts/shared-payment-tokens · https://docs.stripe.com/agentic-commerce/concepts/agent-identification · https://docs.stripe.com/agentic-commerce/sellers/use-cases/retail
- https://docs.stripe.com/payments/machine · https://docs.stripe.com/payments/machine/mpp · https://stripe.com/blog/machine-payments-protocol (18-mar-2026)

**AP2 / FIDO**
- https://github.com/google-agentic-commerce/AP2 (`CHANGELOG.md`, `docs/ap2/specification.md`, `checkout_mandate.md`, `payment_mandate.md`, `docs/index.md`) · https://ap2-protocol.org/
- https://blog.google/products-and-platforms/platforms/google-pay/agent-payments-protocol-fido-alliance/ (28-abr-2026)
- https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/ (28-abr-2026)

**UCP / Google / Shopify / Microsoft**
- https://github.com/Universal-Commerce-Protocol/ucp (README, releases, `docs/documentation/announcements.md`, `roadmap.md`, `docs/specification/overview/index.md`, `shopping/checkout/rest.md`, `shopping/checkout/mcp.md`) · https://github.com/Universal-Commerce-Protocol/.github (`GOVERNANCE.md`, `MAINTAINERS.md`)
- https://ucp.dev/latest/specification/overview/ · https://ucp.dev/documentation/ucp-and-ap2/
- https://blog.google/products-and-platforms/products/shopping/ucp-checkout-expansion/ (10-dic-2026)
- https://blog.google/products-and-platforms/products/shopping/google-shopping-cart/ (19-may-2026)
- https://developers.google.com/merchant/ucp
- https://shopify.com/agentic-storefronts · https://shopify.dev/docs/agents
- https://about.ads.microsoft.com/en/solutions/technology/agentic-commerce

**x402 / MPP / cloud**
- https://github.com/x402-foundation/x402 (`specs/x402-specification-v2.md`, `specs/transports-v2/http.md`, `specs/schemes/`)
- https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications (14-jul-2026)
- https://paymentauth.org/ · https://mpp.dev/overview
- https://developers.cloudflare.com/agents/agentic-payments/
- https://aws.amazon.com/about-aws/whats-new/2026/04/amazon-bedrock-agentcore-payments-preview (7-may-2026) · https://aws.amazon.com/about-aws/whats-new/2026/08/bedrock-agentcore-payments-ga/ (18-ago-2026)
- https://www.coindesk.com/business/2026/12/11/ai-agents-went-mainstream-in-2026-but-their-use-of-crypto-was-mostly-limited-to-micropayments-that-might-not-change-in-2027 (11-dic-2026)

**Redes, identidad y otros**
- https://www.ietf.org/archive/id/draft-ietf-webbotauth-httpsig-protocol-01.html (29-oct-2026)
- https://datatracker.ietf.org/doc/html/draft-panero-httpbis-user-signals-00 (citado por OpenAI; no abierto)
- https://github.com/visa/trusted-agent-protocol · https://developer.visa.com/capabilities/trusted-agent-protocol/overview
- https://investor.visa.com/news/news-details/2026/Visa-Opens-the-Door-to-AI-Driven-Shopping-for-Businesses-Worldwide/default.aspx (8-abr-2026)
- https://corporate.visa.com/en/sites/visa-perspectives/innovation/visa-card-specification-sdk-for-machine-payments-protocol.html (18-mar-2026)
- https://www.americanexpress.com/en-us/company/agentic-commerce/
- https://developer.paypal.com/agentic-commerce-services/about · https://developer.paypal.com/docsai/growth/agentic-commerce/store-sync/overview
- https://github.com/anthropics/commerce-agents
- https://arxiv.org/abs/2610.17378 (12-oct-2026)
- https://www.axios.com/2026/09/21/amazon-meta-muse-ai-agentic-shopping (21-sep-2026; solo titular/resumen)

**Chile y América Latina**
- https://chocale.cl/2026/12/visa-y-transbank-preparar-a-los-comercios-para-los-pagos-agenticos/ (15-dic-2026)
- https://www.itsitio.com/ch/inteligencia-artificial/mastercard-prueba-en-chile-una-nueva-era-de-pagos-agentes-de-ia-que-pueden-comprar-por-el-usuario/ (4-sep-2026)
- https://www.emol.com/noticias/Economia/2026/05/27/1201063/comercio-agentico-chile-ia.html (27-may-2026)
- https://www.mercadopago.com.co/developers/es/news/2026/09/30/Implement-payments-in-your-AI-agent-s-checkout (24-sep-2026) · https://github.com/mercadopago/commerce-agents-checkout
