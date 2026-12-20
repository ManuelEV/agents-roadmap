import type { IsoSpec } from '../components/iso/types'

const json = (v: unknown) => JSON.stringify(v, null, 2)

/* Mismo resultado que runTool('get_order_status', { order_id: '4821' }) en src/sim/andes. */
const ORDER_4821 = {
  status: 'success',
  order_id: '4821',
  state: 'en_ruta',
  items: ['1× Zapatillas trekking Cordillera 41'],
  total_clp: 69990,
  carrier: 'AndesExpress',
  tracking: 'AX-88213-CL',
  eta: '2026-11-14',
}

const SYSTEM_VOZ =
  'Eres Andi, el agente de Andes Market, y atiendes por teléfono. Frases cortas, sin listas ni formato. Antes de usar un número de pedido, repítelo y confírmalo. Si la persona pide un humano, transfiere.'

/* -------------------------------------------------------------------------- */
/* Cascada: transporte → turno → STT → LLM + herramientas → TTS                */
/* -------------------------------------------------------------------------- */

export const vozCascada: IsoSpec = {
  id: 'voz-cascada',
  title: 'Cascada: Camila llama por el pedido 4821',
  summary:
    'En la **cascada** cada etapa es una pieza separada que puedes ver y reemplazar: el transporte trae el audio, la **detección de turno** decide cuándo terminó de hablar Camila, el **STT** lo convierte en texto, **Andi** (un LLM con herramientas) decide y llama a `get_order_status`, y el **TTS** convierte la respuesta en voz. Recorre los pasos para ver qué viaja entre etapas y dónde se pierde tiempo. Los payloads son ilustrativos: cada proveedor usa sus propios nombres de eventos.',
  height: 500,
  zones: [
    { id: 'entrada', label: 'oído', from: [4.6, -1.4], to: [10.4, 1.4], tone: 'infra' },
    { id: 'salida', label: 'voz', from: [4.6, 2.0], to: [10.4, 4.6], tone: 'model' },
  ],
  nodes: [
    { id: 'camila', label: 'Camila', sub: 'cus_7781 · por teléfono', at: [0, 0], shape: 'person', tone: 'user', icon: 'user', info: 'Camila Rojas llama a Andes Market para saber dónde está su pedido 4821. No ve pantalla: todo lo que el agente quiera mostrarle tiene que decirlo.' },
    { id: 'transporte', label: 'Transporte', sub: 'SIP · WebRTC · WebSocket', at: [3, 0], shape: 'box', tone: 'infra', icon: 'network', info: 'Por teléfono llega por un trunk **SIP**; en una app o navegador, por **WebRTC**; entre servidores, por **WebSocket** (por ejemplo, Twilio Media Streams entrega el audio crudo de la llamada por WebSocket).' },
    { id: 'turno', label: 'Detección de turno', sub: 'VAD + fin de turno', at: [6, 0], shape: 'diamond', tone: 'guard', icon: 'timer', info: 'El **VAD** detecta si hay voz o silencio. Un detector de **fin de turno** (por ejemplo, el TurnDetector de LiveKit o Smart Turn de Pipecat) decide si la persona terminó la idea o solo hizo una pausa.' },
    { id: 'stt', label: 'STT', sub: 'voz → texto', at: [9, 0], shape: 'box', tone: 'model', icon: 'message', info: 'Transcribe en streaming: entrega resultados parciales mientras la persona habla y uno final al cerrar el turno. Los números, nombres propios y códigos son su punto débil.' },
    { id: 'andi', label: 'Andi', sub: 'LLM + herramientas', at: [12.6, 0], shape: 'tall', tone: 'agent', icon: 'bot', info: 'El mismo agente que en texto: un LLM con instrucciones y herramientas. Lo que cambia es el prompt (frases cortas, nada de formato) y el presupuesto de tiempo de cada turno.' },
    { id: 'tool', label: 'get_order_status', sub: 'herramienta de negocio', at: [12.6, -3.4], shape: 'box', tone: 'tool', icon: 'wrench', info: 'Devuelve estado, transportista, seguimiento y fecha estimada del pedido. En voz, mientras corre, el agente debe decir algo para que la línea no quede en silencio.' },
    { id: 'tts', label: 'TTS', sub: 'texto → voz', at: [7.5, 3.3], shape: 'box', tone: 'model', icon: 'sparkles', info: 'Sintetiza la respuesta en streaming, frase por frase, para que el primer audio salga antes de que el LLM termine de escribir.' },
  ],
  edges: [
    { from: 'camila', to: 'transporte', label: 'audio' },
    { from: 'transporte', to: 'turno' },
    { from: 'turno', to: 'stt' },
    { from: 'stt', to: 'andi', label: 'texto' },
    { from: 'andi', to: 'tool' },
    { from: 'andi', to: 'tts', route: 'z' },
    { from: 'tts', to: 'transporte', route: 'x' },
  ],
  steps: [
    {
      title: '1 · Entra la llamada',
      body: 'Camila marca el número de Andes Market. La llamada llega por un trunk **SIP** a tu plataforma de voz (o por **WebRTC** si habla desde la app) y el audio empieza a fluir en pequeños trozos. Desde aquí corre el reloj: cada etapa que sigue suma tiempo antes de que Camila escuche algo.',
      flows: ['camila>transporte: audio de la llamada'],
      data: {
        title: 'lo que recibe tu backend (ilustrativo)',
        lang: 'yaml',
        content: [
          'llamada:',
          '  canal: sip                # o webrtc desde la app',
          '  numero_destino: Andes Market · atención',
          '  audio: stream continuo en trozos pequeños',
          'agente: andes_ops (Andi)',
          'saludo: "Hola, soy Andi, el asistente virtual de Andes Market. ¿En qué te ayudo?"',
        ].join('\n'),
        hl: ['canal: sip', 'asistente virtual'],
      },
    },
    {
      title: '2 · ¿Terminó de hablar?',
      body: 'Camila dice "quiero saber dónde está mi pedido… cuatro ocho dos uno". Hace una pausa en medio. Un **VAD** solo ve silencio y cortaría ahí; un detector de **fin de turno semántico** mira también las palabras y espera, porque "mi pedido…" no es una idea completa.',
      flows: ['transporte>turno: frames de audio'],
      focus: ['turno'],
      data: {
        title: 'dos formas de cerrar el turno (ilustrativo)',
        lang: 'text',
        content: [
          'audio:  "quiero saber dónde está mi pedido…"   [pausa]   "…cuatro ocho dos uno"',
          '',
          'solo VAD (silencio)       → corta en la pausa: el STT recibe una frase sin número',
          'fin de turno semántico    → espera: "mi pedido…" no está completo',
          '',
          'resultado: un solo turno con el número completo',
        ].join('\n'),
        hl: ['solo VAD', 'fin de turno semántico'],
      },
    },
    {
      title: '3 · Transcribir y normalizar',
      body: 'El **STT** entrega parciales mientras Camila habla y un final al cerrar el turno. El número puede llegar como "4821", "48 21" o "cuatro ocho dos uno". Normaliza antes de llamar a la herramienta y trata el resultado como **dato por confirmar**, no como verdad.',
      flows: ['turno>stt', 'stt>andi: transcripción final'],
      data: {
        title: 'parciales y final del STT (ilustrativo)',
        lang: 'text',
        content: [
          'parcial  "quiero saber dónde está mi pedido"',
          'parcial  "quiero saber dónde está mi pedido cuatro ocho"',
          'final    "quiero saber dónde está mi pedido 48 21"',
          '',
          'normalizado → order_id = "4821"   (confirmar con Camila antes de actuar)',
        ].join('\n'),
        hl: ['final', 'normalizado'],
      },
    },
    {
      title: '4 · Decidir y llenar el silencio',
      body: 'Andi recibe texto, como cualquier agente. Decide llamar a `get_order_status` y, **en el mismo turno**, emite una frase corta que el TTS puede decir de inmediato: "Déjame revisar tu pedido 4821". Así la línea no queda muda mientras la herramienta responde.',
      flows: ['andi>tool: get_order_status', 'andi>tts: frase de espera'],
      data: {
        title: 'messages (forma de la Messages API)',
        messages: [
          { role: 'system', content: SYSTEM_VOZ },
          { role: 'user', content: 'quiero saber dónde está mi pedido 48 21', note: 'transcripción final' },
          {
            role: 'assistant',
            content: [
              { type: 'text', text: 'Déjame revisar tu pedido 4821.' },
              { type: 'tool_use', id: 'toolu_01', name: 'get_order_status', input: { order_id: '4821' } },
            ],
          },
        ],
        hl: [2],
        newFrom: 2,
      },
    },
    {
      title: '5 · La herramienta responde',
      body: 'El backend de Andes Market devuelve el pedido: en ruta con AndesExpress, seguimiento `AX-88213-CL`, entrega estimada el 14 de noviembre. Si la herramienta tardara más, la frase de espera ya cubrió el silencio; si tarda mucho, conviene una herramienta **asíncrona** y avisar.',
      flows: ['tool>andi: resultado'],
      data: { title: 'tool_result de get_order_status', lang: 'json', content: json(ORDER_4821), hl: ['"state"', '"tracking"', '"eta"'] },
    },
    {
      title: '6 · Escribir para el oído',
      body: 'La respuesta no puede ser una tabla ni una lista. Andi escribe dos frases y deja los datos difíciles (el seguimiento) para cuando Camila los pida. El texto sale **en streaming** hacia el TTS, frase por frase, para que el primer audio no espere la respuesta completa.',
      flows: ['andi>tts: texto en streaming'],
      data: {
        title: 'texto que va al TTS',
        lang: 'text',
        content: [
          'frase 1 → "Tu pedido 4821 va en camino con AndesExpress."',
          'frase 2 → "Debería llegar el 14 de noviembre. ¿Quieres el número de seguimiento?"',
          '',
          'evitar  → "Estado: en_ruta | Carrier: AndesExpress | ETA: 2026-11-14"',
        ].join('\n'),
        hl: ['frase 1', 'evitar'],
      },
    },
    {
      title: '7 · Audio de vuelta',
      body: 'El TTS sintetiza la primera frase y el audio vuelve por el mismo transporte. El intervalo entre que Camila dejó de hablar y que escucha la primera sílaba es el **tiempo al primer audio**: la métrica que más pesa en cómo se siente la llamada, y la suma de todas las etapas anteriores.',
      flows: ['tts>transporte: audio', 'transporte>camila'],
      focus: ['tts', 'transporte', 'camila'],
    },
    {
      title: '8 · Barge-in: Camila interrumpe',
      body: 'A mitad de la segunda frase Camila dice "sí, dame el seguimiento". El VAD detecta voz mientras el TTS habla: hay que **cortar la reproducción**, descartar el audio pendiente y dejar en el historial solo lo que Camila alcanzó a oír. Un detector adaptativo distingue una interrupción real de un "ajá" de asentimiento.',
      flows: ['camila>transporte: "sí, dame el seguimiento"', 'transporte>turno: voz durante el TTS'],
      focus: ['turno', 'tts'],
      data: {
        title: 'qué hace el pipeline al detectar voz (ilustrativo)',
        lang: 'text',
        content: [
          '1. turno: voz del usuario mientras suena el TTS',
          '2. ¿interrupción real o asentimiento ("ajá", "mm")?  → real',
          '3. detener reproducción y vaciar el audio pendiente',
          '4. historial: "Debería llegar el 14 de noviem…" (solo lo escuchado)',
          '5. nuevo turno de usuario: "sí, dame el seguimiento"',
        ].join('\n'),
        hl: ['detener reproducción', 'solo lo escuchado'],
      },
    },
    {
      title: '9 · Leer de vuelta el dato crítico',
      body: 'Un código como `AX-88213-CL` dicho de corrido se pierde. Andi lo deletrea por grupos y ofrece repetirlo. Lo mismo vale para RUT, direcciones y montos: **léelos de vuelta** y pide confirmación antes de cualquier acción que cambie algo.',
      flows: ['andi>tts: deletreo por grupos', 'tts>transporte', 'transporte>camila'],
      data: {
        title: 'respuesta pensada para el oído',
        lang: 'text',
        content: [
          '"El seguimiento es A, X… ocho, ocho, dos, uno, tres… guion, C, L."',
          '"¿Te lo repito?"',
        ].join('\n'),
        hl: ['A, X', '¿Te lo repito?'],
      },
    },
  ],
}

/* -------------------------------------------------------------------------- */
/* Speech-to-speech: un modelo realtime que escucha, decide y habla            */
/* -------------------------------------------------------------------------- */

export const vozS2s: IsoSpec = {
  id: 'voz-s2s',
  title: 'Speech-to-speech: un solo modelo atiende a Camila',
  summary:
    'Un **modelo realtime** recibe el audio de Camila, decide, llama a `get_order_status` y responde **directamente en audio**, sin pasar por texto intermedio. Menos piezas y menos saltos, a cambio de menos control sobre cada etapa. Al final, la variante **full-duplex con backend delegado**, donde el modelo de voz conversa y otro agente razona. Payloads ilustrativos salvo donde se indica la fuente.',
  height: 480,
  nodes: [
    { id: 'camila', label: 'Camila', sub: 'cus_7781 · por teléfono', at: [0, 0], shape: 'person', tone: 'user', icon: 'user', info: 'La misma llamada por el pedido 4821, ahora atendida por un modelo de voz de extremo a extremo.' },
    { id: 'transporte', label: 'Transporte', sub: 'WebRTC · WebSocket · SIP', at: [3.4, 0], shape: 'box', tone: 'infra', icon: 'network', info: 'Las APIs realtime aceptan **WebRTC** (navegador o app) y **WebSocket** (servidor); algunas reciben llamadas **SIP** directamente, como la Realtime API de OpenAI.' },
    { id: 'modelo', label: 'Modelo realtime', sub: 'audio → audio', at: [7, 0], shape: 'sphere', tone: 'model', icon: 'brain', info: 'Un solo modelo interpreta el audio, decide qué hacer (incluido llamar herramientas) y habla. Ejemplos vigentes: `gpt-realtime-2.1`, `gemini-live-1`, Amazon Nova 2.5 Sonic.' },
    { id: 'tool', label: 'get_order_status', sub: 'herramienta de negocio', at: [7, -3.4], shape: 'box', tone: 'tool', icon: 'wrench', info: 'La misma herramienta que en la cascada. El modelo realtime la invoca con una llamada de función; tu backend la ejecuta y devuelve el resultado a la sesión.' },
    { id: 'backend', label: 'Agente de backend', sub: 'razona y usa tools', at: [10.6, -1.7], shape: 'tall', tone: 'agent', icon: 'bot', info: 'Solo en la variante **full-duplex con backend delegado** (por ejemplo, GPT-Live): el modelo de voz conversa y delega el razonamiento y las herramientas en este agente, tuyo o alojado por el proveedor.' },
    { id: 'humano', label: 'Ejecutiva de Andes', sub: 'atención humana', at: [3.4, 3.4], shape: 'person', tone: 'user', icon: 'hand', info: 'Destino de la transferencia cuando Camila pide una persona o el caso sale del alcance del agente.' },
  ],
  edges: [
    { from: 'camila', to: 'transporte', label: 'audio' },
    { from: 'transporte', to: 'modelo', label: 'audio' },
    { from: 'modelo', to: 'tool' },
    { from: 'modelo', to: 'backend', route: 'x', dashed: true },
    { from: 'backend', to: 'tool', route: 'z', dashed: true },
    { from: 'transporte', to: 'humano', route: 'z', dashed: true },
  ],
  steps: [
    {
      title: '1 · Conectar la sesión',
      body: 'En la app, el navegador abre una sesión **WebRTC** con el modelo; desde un servidor, un **WebSocket**. Por teléfono, OpenAI documenta que el trunk SIP apunta a su endpoint y tu backend recibe un webhook para aceptar, rechazar, transferir o colgar la llamada.',
      flows: ['camila>transporte: llamada', 'transporte>modelo: sesión realtime'],
      data: {
        title: 'llamada SIP en la Realtime API (según la guía de OpenAI, resumido)',
        lang: 'text',
        content: [
          'trunk SIP  → sip:$PROJECT_ID@sip.api.openai.com;transport=tls',
          'webhook    → realtime.call.incoming   (Live API: live.transport.incoming)',
          'tu backend → /accept · reject · /refer · /hangup',
          'DTMF       → transport.dtmf.received / transport.dtmf.send',
        ].join('\n'),
        hl: ['realtime.call.incoming', '/accept'],
      },
    },
    {
      title: '2 · El modelo decide el turno',
      body: 'No hay VAD ni STT separados: el propio modelo escucha. En la Realtime API eliges `server_vad` (corta por silencios) o `semantic_vad` (corta cuando el modelo cree, por las palabras, que Camila terminó), con un nivel de `eagerness`. Menos piezas que ajustar, pero también menos lugares donde intervenir.',
      flows: ['transporte>modelo: audio continuo'],
      focus: ['modelo'],
      data: {
        title: 'detección de turno en la Realtime API (opciones documentadas)',
        lang: 'text',
        content: [
          'server_vad    "chunks the audio based on periods of silence"',
          'semantic_vad  corta cuando el modelo cree que el usuario terminó',
          '              eagerness: low | medium | high | auto',
        ].join('\n'),
        hl: ['server_vad', 'semantic_vad'],
      },
    },
    {
      title: '3 · Llamar la herramienta hablando',
      body: 'El modelo entiende "mi pedido cuatro ocho dos uno", dice "déjame revisar" y emite la llamada a `get_order_status`. Tu backend la ejecuta. Con herramientas **asíncronas** (Nova 2.5 Sonic y la Live API de Gemini las documentan) la conversación puede seguir mientras llega el resultado.',
      flows: ['modelo>tool: get_order_status', 'modelo>transporte: "déjame revisar"'],
      data: {
        title: 'llamada de función (forma simplificada)',
        lang: 'json',
        content: json({ name: 'get_order_status', arguments: { order_id: '4821' } }),
        hl: ['"get_order_status"', '"4821"'],
      },
    },
    {
      title: '4 · Responder en audio',
      body: 'El resultado vuelve a la sesión y el modelo genera la respuesta **directamente como audio**, con entonación propia. No hay texto intermedio que puedas revisar antes de que suene: si necesitas auditar lo dicho, guarda la transcripción y registra cada llamada de herramienta.',
      flows: ['tool>modelo: resultado', 'modelo>transporte: audio', 'transporte>camila'],
      data: { title: 'resultado devuelto a la sesión', lang: 'json', content: json(ORDER_4821), hl: ['"state"', '"eta"'] },
    },
    {
      title: '5 · Interrupciones',
      body: 'Si Camila interrumpe, el propio modelo detecta su voz y deja de hablar. Lo que configuras es la sensibilidad (`eagerness` en la Realtime API; GPT-Live 1.2 agregó el ajuste `speech_eagerness`). Pruébalo con ruido de fondo real: una tos o la televisión no deberían cortar la respuesta.',
      flows: ['camila>transporte: "sí, dame el seguimiento"', 'transporte>modelo'],
      focus: ['modelo', 'camila'],
    },
    {
      title: '6 · Variante: full-duplex con backend',
      body: 'En la arquitectura **full-duplex con backend delegado**, el modelo de voz escucha y habla al mismo tiempo y delega el razonamiento y las herramientas en un agente aparte: el tuyo (*client delegation*) o un modelo de la Responses API alojado por OpenAI (*Responses delegation*). La voz queda fluida y la lógica de negocio vive donde ya la tienes.',
      flows: ['modelo>backend: delegar', 'backend>tool: get_order_status', 'tool>backend', 'backend>modelo: respuesta'],
      focus: ['backend', 'modelo'],
    },
    {
      title: '7 · Transferir a una persona',
      body: 'Camila pide hablar con alguien por un cambio de dirección. El agente lo anuncia, resume el caso para la ejecutiva y transfiere. En SIP, OpenAI documenta `/refer` con `Refer-To` hacia un `tel:` o `sip:`; LiveKit ofrece transferencia fría (SIP REFER) y cálida.',
      flows: ['modelo>transporte: "te paso con una ejecutiva"', 'transporte>humano: transferencia'],
      data: {
        title: 'resumen que acompaña la transferencia (ilustrativo)',
        lang: 'yaml',
        content: [
          'cliente: cus_7781 (Camila Rojas)',
          'pedido: "4821"            # confirmado de vuelta con la clienta',
          'estado: en_ruta · AndesExpress AX-88213-CL · llega 2026-11-14',
          'pide: cambiar la dirección de entrega',
          'motivo_transferencia: fuera del alcance del agente',
        ].join('\n'),
        hl: ['pide:', 'motivo_transferencia'],
      },
    },
  ],
}
