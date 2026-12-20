import type { IsoSpec } from '../components/iso/types'

const json = (v: unknown) => JSON.stringify(v, null, 2)

const PREGUNTA = '¿Dónde está mi pedido 4821?'

/* ------------------------------------------------------------------ */
/* Agente administrado en la plataforma de un laboratorio              */
/* ------------------------------------------------------------------ */

export const labManagedAgent: IsoSpec = {
  id: 'lab-managed-agent',
  title: 'Andi como agente administrado en la plataforma de un laboratorio',
  summary:
    'La misma consulta de siempre (Camila pregunta por el pedido **4821**), servida por un **agente administrado**: la Agents API de OpenAI o Claude Managed Agents. El laboratorio corre el **loop**, el **modelo**, las tools incorporadas y el **sandbox**; de tu lado quedan la app, el servidor MCP y los sistemas de Andes Market. Los payloads son **ilustrativos**: llevan claves en español a propósito, porque los endpoints y campos exactos de cada API están a confirmar en su documentación. Lo único con formato real es la llamada MCP.',
  height: 500,
  zones: [
    { id: 'tuyo', label: 'Tu lado · Andes Market', from: [-1.4, -1.7], to: [4.6, 4.7], tone: 'infra' },
    { id: 'lab', label: 'Lado del laboratorio · OpenAI o Anthropic', from: [5.3, -4.4], to: [15.5, 1.7], tone: 'agent' },
  ],
  nodes: [
    { id: 'camila', label: 'Camila', sub: 'chat de Andes Market', at: [0, 0], shape: 'person', tone: 'user', icon: 'user', info: 'Camila Rojas (`cus_7781`) escribe en el chat de la tienda. Nunca habla con el laboratorio: habla con tu aplicación.' },
    { id: 'app', label: 'Tu app', sub: 'backend + API key', at: [3.2, 0], shape: 'box', tone: 'infra', icon: 'server', info: 'Tu backend autentica a la clienta, guarda la API key del laboratorio y decide qué sesión corresponde a cada conversación. En OpenAI, la UI puede ser **ChatKit** conectado a este servidor.' },
    { id: 'api', label: 'API de agentes', sub: 'sesiones · eventos', at: [6.6, 0], shape: 'hex', tone: 'gateway', icon: 'router', info: 'La puerta de entrada: **Agents API** (OpenAI, beta pública desde el 10-09-2026) o **Claude Managed Agents** (Anthropic, beta, header `managed-agents-2026-04-01`). Ambas trabajan con un agente definido de antemano, sesiones y un flujo de eventos.' },
    { id: 'store', label: 'Sesión', sub: 'historial · progreso', at: [6.6, -2.9], shape: 'cylinder', tone: 'memory', icon: 'database', info: 'El laboratorio guarda la sesión: historial, progreso y compactación del contexto. En Anthropic hay además **memory stores** (beta) con versiones inmutables; es estado que vive fuera de tu infraestructura.' },
    { id: 'loop', label: 'Harness', sub: 'loop administrado', at: [10.9, 0], shape: 'tall', tone: 'agent', icon: 'repeat', info: 'El loop del agente ya escrito. En OpenAI es el harness de **Codex** administrado ("OpenAI manages sessions, orchestration, context compaction, and recovery"); en Anthropic, el *agent harness* preconfigurado de Managed Agents. Tu código no orquesta las vueltas del loop.' },
    { id: 'model', label: 'Modelo', sub: 'GPT o Claude', at: [10.9, -2.9], shape: 'sphere', tone: 'model', icon: 'brain', info: 'Solo modelos de la familia del laboratorio: `gpt-6.2-sol` o `claude-opus-5-5`, por ejemplo. Los tokens se cobran a la tarifa normal de la API.' },
    { id: 'sandbox', label: 'Sandbox', sub: 'shell · archivos · web', at: [14.1, 0], shape: 'box', tone: 'tool', icon: 'terminal', info: 'El entorno donde corren las tools incorporadas (shell o bash, archivos, búsqueda web). Puede ser el alojado por el laboratorio o uno autoalojado (`self_hosted` en OpenAI, que también permite no usar sandbox; *environment* autoalojado en Anthropic).' },
    { id: 'mcp', label: 'Servidor MCP', sub: 'tools de Andi', at: [3.2, 3.2], shape: 'box', tone: 'protocol', icon: 'plug', info: 'Tu servidor MCP remoto expone `get_order_status`, `track_shipment`, `get_stock` y `request_refund`. El harness lo llama desde la nube del laboratorio, así que debe ser alcanzable y exigir autorización.' },
    { id: 'orders', label: 'Pedidos', sub: 'sistemas internos', at: [0, 3.2], shape: 'stack', tone: 'data', icon: 'database', info: 'La base de pedidos y la API de AndesExpress. Solo el servidor MCP llega hasta aquí, con su propia credencial.' },
  ],
  edges: [
    { from: 'camila', to: 'app' },
    { from: 'app', to: 'api', label: 'HTTPS' },
    { from: 'api', to: 'store', dashed: true },
    { from: 'api', to: 'loop' },
    { from: 'loop', to: 'model' },
    { from: 'loop', to: 'sandbox' },
    { from: 'loop', to: 'mcp', route: 'z', label: 'MCP' },
    { from: 'mcp', to: 'orders' },
  ],
  steps: [
    {
      title: '1 · Camila pregunta',
      body: 'La pregunta llega a **tu** aplicación, no al laboratorio. Tu backend identifica a la clienta y busca (o crea) la sesión de agente que corresponde a esta conversación.',
      flows: ['camila>app: mensaje'],
      data: {
        title: 'mensaje que recibe tu backend (ilustrativo)',
        lang: 'json',
        content: json({ cliente: 'cus_7781', conversacion: 'chat_5f2a', texto: PREGUNTA }),
        hl: ['"texto"'],
      },
    },
    {
      title: '2 · Tu app abre o reanuda la sesión',
      body: 'El agente (`andes_ops`: modelo, instrucciones, tools, servidores MCP, skills) se define **una vez**; en cada turno tu app solo envía el mensaje a una **sesión**. A partir de aquí no hay loop en tu código: lo ejecuta el laboratorio.',
      flows: ['app>api: mensaje a la sesión', 'store>api'],
      data: {
        title: 'lo que envía tu app (ilustrativo, no es el esquema de ninguna API)',
        lang: 'json',
        content: json({
          agente: 'andes_ops',
          sesion: 'la de chat_5f2a',
          entrada: PREGUNTA,
          definido_antes: { modelo: 'uno de la familia del laboratorio', instrucciones: 'Eres Andi, el agente de operaciones de Andes Market…', mcp: ['servidor MCP de Andes Market'] },
        }),
        hl: ['"sesion"', '"entrada"'],
      },
    },
    {
      title: '3 · El harness llama al modelo',
      body: 'El harness administrado arma el contexto (instrucciones, historial de la sesión, definiciones de tools) y llama al modelo. El modelo no responde todavía: pide la herramienta `get_order_status`.',
      flows: ['api>loop', 'loop>model: contexto + tools', 'model>loop: tool call'],
      data: {
        title: 'conversación dentro del loop (bloques al estilo Messages API)',
        messages: [
          { role: 'system', content: 'Eres Andi, el agente de operaciones de Andes Market (retail online en Chile)…' },
          { role: 'user', content: PREGUNTA },
          { role: 'assistant', note: 'llamada 1', content: [{ type: 'tool_use', id: 'call_01', name: 'get_order_status', input: { order_id: '4821' } }] },
        ],
        hl: [2],
        newFrom: 2,
      },
    },
    {
      title: '4 · Tu herramienta, por MCP',
      body: 'La tool es tuya, así que la llamada **sale de la nube del laboratorio** hacia tu servidor MCP remoto, que consulta el sistema de pedidos con su propia credencial. La alternativa es una *custom tool* o *function calling*: la petición vuelve a tu app y tú devuelves el resultado.',
      flows: ['loop>mcp: tools/call', 'mcp>orders', 'orders>mcp', 'mcp>loop: resultado'],
      data: {
        title: 'tools/call que recibe tu servidor MCP',
        lang: 'json',
        content: json({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'get_order_status', arguments: { order_id: '4821' } } }),
        hl: ['"method": "tools/call"', '"get_order_status"'],
      },
    },
    {
      title: '5 · Segunda vuelta del loop',
      body: 'Con el estado del pedido en el contexto, el modelo pide `track_shipment` para el último evento del transportista y, con ambos resultados, redacta la respuesta. Son dos vueltas del loop que tu app no orquestó.',
      flows: ['loop>model: + resultados', 'loop>mcp: track_shipment', 'mcp>loop'],
      data: {
        title: 'resultados de las dos tools',
        lang: 'json',
        content: json({
          get_order_status: { status: 'success', order_id: '4821', state: 'en_ruta', items: ['1× Zapatillas trekking Cordillera 41'], total_clp: 69990, carrier: 'AndesExpress', tracking: 'AX-88213-CL', eta: '2026-11-14' },
          track_shipment: { status: 'success', tracking: 'AX-88213-CL', last_event: 'En reparto · Valparaíso', eta: '2026-11-14', updated_at: '2026-11-13T09:40:00-03:00' },
        }),
        hl: ['"state": "en_ruta"', '"last_event"'],
      },
    },
    {
      title: '6 · Lo que este turno no usó',
      body: 'El **sandbox** y las tools incorporadas (shell, archivos, búsqueda web) están disponibles aunque esta consulta no los necesite: sirven cuando Andi deba analizar un CSV de despachos o generar un reporte. Es además lo que se cobra aparte de los tokens.',
      focus: ['sandbox', 'store'],
      data: {
        title: 'qué se cobra además de los tokens (visto el 20-dic-2026)',
        lang: 'json',
        content: json({
          openai_agents_api: 'tokens del modelo + tools + contenedores a tarifa estándar (precio propio del sandbox alojado: a confirmar)',
          claude_managed_agents: 'tokens + US$0.08 por hora de sesión en estado running',
        }),
        hl: ['"openai_agents_api"', '"claude_managed_agents"'],
      },
    },
    {
      title: '7 · Eventos de vuelta',
      body: 'El harness emite **eventos** a medida que avanza (tool calls, texto, fin del turno) y guarda el progreso en la sesión. Tu app los recibe en streaming (SSE en Managed Agents) y muestra la respuesta a Camila.',
      flows: ['loop>api', 'api>store', 'api>app: eventos', 'app>camila: respuesta'],
      data: {
        title: 'eventos del turno (ilustrativo, nombres no oficiales)',
        lang: 'json',
        content: json([
          { evento: 'tool_call', tool: 'get_order_status', via: 'MCP' },
          { evento: 'tool_call', tool: 'track_shipment', via: 'MCP' },
          { evento: 'mensaje', texto: 'Tu pedido 4821 (Zapatillas trekking Cordillera 41) va en reparto en Valparaíso con AndesExpress, seguimiento AX-88213-CL. La entrega estimada es el 14 de noviembre.' },
          { evento: 'turno_terminado' },
        ]),
        hl: ['"mensaje"', '"turno_terminado"'],
      },
    },
  ],
}
