import type { Tone } from '@/components/ui'
import { MODELS as BASE_MODELS, MODEL_LITE, MODEL_ROOT, MODEL_WORKER, type GeminiModel, type ModelTier } from '@/sim/google/models'

/* Catálogo de esta lección, verificado el 20-dic-2026 contra:
   - aistudio.google.com/docs/pricing · /docs/changelog · /docs/deprecations (Gemini API, nivel pagado)
   - docs.cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versions (ciclo de vida en la plataforma cloud)
   - cloud.google.com/gemini-enterprise-agent-platform/generative-ai/pricing (precios cloud)
   Parte del catálogo compartido y le aplica lo que cambió entre el 13-nov y el 20-dic-2026. */
export type CatalogModel = GeminiModel & { /** etiqueta de estado cuando "GA" no alcanza */ statusLabel?: string }

const base = (id: string) => BASE_MODELS.find((m) => m.id === id)!

export const MODELS: CatalogModel[] = [
  {
    ...base('gemini-4-carbon'),
    input: 4,
    output: 20,
    inputAfter: undefined,
    outputAfter: undefined,
    promoUntil: undefined,
    status: 'GA',
    bestFor: 'El frontier más capaz: planificación larga, análisis difíciles, código complejo.',
    notes: 'La promoción de US$ 2 / 10 terminó el 30-nov-2026. Sin fecha de retiro anunciada. Sin nivel gratuito en la API.',
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    tier: 'frontier',
    input: 3,
    output: 15,
    context: 1_048_576,
    status: 'GA',
    released: '2026-11-18',
    thinking: 'LOW / MEDIUM / HIGH (defecto) / XHIGH',
    bestFor: 'Frontier de equilibrio entre profundidad y eficiencia, pensado para flujos agénticos largos.',
    speed: 3.2,
    capability: 4.6,
    notes: 'Computer use, code execution, function calling y URL context. Endpoints global/us/eu. Según Google, en HIGH cuesta ~32 % menos por tarea que Carbon. Sin fecha de retiro anunciada. Sin nivel gratuito en la API.',
  },
  {
    id: 'gemini-helium',
    name: 'Gemini Helium',
    tier: 'everyday',
    input: 1.5,
    output: 7.5,
    context: 1_048_576,
    status: 'GA',
    released: '2026-12-18',
    thinking: 'la API lista cinco niveles (minimal, low, medium, high por defecto, xhigh); el número exacto está a confirmar en la documentación',
    bestFor: 'Sucesor de Hydrogen como modelo diario para código y flujos agénticos (el id no lleva "4").',
    speed: 2,
    capability: 4,
    notes: 'En la plataforma cloud salió GA "para clientes empresariales verificados en regiones seleccionadas": valida que tu proyecto lo tenga antes de migrar. Nivel gratuito en la API. Soporta computer use y RAG Engine; no soporta Live API ni tuning. Sin fecha de retiro anunciada.',
  },
  {
    ...base('gemini-4-hydrogen'),
    status: 'GA',
    thinking: 'LOW / MEDIUM / HIGH / XHIGH (MINIMAL o thinking_budget devuelven HTTP 400)',
    notes: 'Sigue activo y sin fecha de retiro anunciada; Gemini Helium (18-dic-2026) lo sucede al mismo precio. Es el modelo por defecto de los proyectos nuevos de Agents CLI desde la versión 1.18.0.',
  },
  {
    ...base('gemini-4-argon'),
    input: 4,
    output: 20,
    inputAfter: undefined,
    outputAfter: undefined,
    promoUntil: undefined,
    status: 'GA',
    statusLabel: 'GA en cloud · deprecado en la API',
    retires: '≥ 2027-10-13 (plataforma cloud)',
    bestFor: 'Primer frontier de la familia 4. Para proyectos nuevos, mira Carbon o Neon.',
    notes: 'Deprecado en la Gemini API el 15-dic-2026: las peticiones de proyectos existentes se enrutan a gemini-4-carbon (a precio Carbon) y los proyectos nuevos no pueden llamarlo. En la plataforma cloud sigue listado GA, con retiro "13-oct-2027 o después"; a confirmar si cloud seguirá el mismo camino.',
  },
  base('gemini-3.8-flash'),
  {
    ...base('gemini-3.5-flash'),
    input: 1.5,
    output: 9,
    bestFor: 'Generación anterior: solo si ya lo tienes homologado. Hoy cuesta más que 3.8 Flash.',
    notes: 'Precio de la plataforma cloud (endpoint global). En la Gemini API fue quitado de AI Studio y las peticiones se enrutan a gemini-3.6-flash.',
  },
  base('gemini-3.5-flash-lite'),
]

export const modelById = (id: string) => MODELS.find((m) => m.id === id)

export const TIER_TONE: Record<ModelTier, Tone> = { frontier: 'model', everyday: 'accent', flash: 'data', lite: 'tool' }
export const TIER_LABEL: Record<ModelTier, string> = { frontier: 'Frontier', everyday: 'Diario', flash: 'Flash', lite: 'Lite' }

/* Roles dentro de un sistema de agentes y el modelo que usan los ejemplos. */
export type Role = { id: string; title: string; desc: string; model: string; tone: Tone; why: string }
export const ROLES: Role[] = [
  {
    id: 'root',
    title: 'Raíz / orquestador',
    desc: 'Lee la conversación, decide a qué sub-agente delegar, redacta la respuesta final.',
    model: MODEL_ROOT,
    tone: 'model',
    why: 'Pocas llamadas por turno pero cada decisión importa: errar la delegación arruina todo lo que sigue. Hydrogen da capacidad alta con 1M de contexto a precio de "modelo diario". Su sucesor, Gemini Helium (18-dic-2026), cuesta lo mismo: cámbiate cuando tu proyecto lo tenga disponible y tu evalset lo confirme.',
  },
  {
    id: 'worker',
    title: 'Especialistas con herramientas',
    desc: 'pedidos_agent, devoluciones_agent, analitica_agent: llaman herramientas y resumen resultados.',
    model: MODEL_WORKER,
    tone: 'data',
    why: 'Son la mayoría de las llamadas. Tareas acotadas con herramientas bien descritas: un Flash GA las resuelve. Hasta el 31-dic-2026 cuesta la mitad que Hydrogen; desde el 1-ene-2027 sube a US$ 1,50 / 7,50, lo mismo que Hydrogen y Helium, así que conviene volver a medir con tu evalset qué modelo dejar aquí.',
  },
  {
    id: 'router',
    title: 'Router / juez / extracción',
    desc: 'Clasificar un mensaje en una etiqueta, juzgar si una respuesta es segura, extraer campos.',
    model: MODEL_LITE,
    tone: 'tool',
    why: 'Una etiqueta de salida, latencia mínima y volumen altísimo: Flash-Lite. Es también lo que la guía de seguridad de ADK sugiere para "Gemini como juez".',
  },
  {
    id: 'deep',
    title: 'Análisis profundo (puntual)',
    desc: 'Un informe semanal, un análisis de causa raíz, código complejo.',
    model: 'gemini-4-carbon',
    tone: 'guard',
    why: 'Solo cuando el razonamiento largo vale lo que cuesta (US$ 4 / 20 por 1M desde el 1-dic-2026). Controlas el esfuerzo con el nivel de thinking, no con temperature. Para flujos agénticos largos mira Neon (US$ 3 / 15). Argon ya no es opción para proyectos nuevos en la Gemini API.',
  },
]

/* Lab de thinking: cómo crece el output según el nivel (proporciones ilustrativas). */
export type ThinkLevel = 'LOW' | 'MEDIUM' | 'HIGH'
export const THINK: Record<ThinkLevel, { thinking: number; answer: number; trace: string[] }> = {
  LOW: {
    thinking: 90,
    answer: 70,
    trace: ['El pedido 4821 tiene tracking → llamo a get_order_status.', 'Respondo con estado y ETA.'],
  },
  MEDIUM: {
    thinking: 420,
    answer: 80,
    trace: [
      'Usuario pregunta por el pedido 4821: necesito datos reales → get_order_status.',
      'Resultado: en_ruta, AndesExpress, ETA 2026-11-14. ¿Conviene también track_shipment? Hay tracking, pero el usuario no pidió detalle del transportista.',
      'Respondo breve: estado, transportista, ETA. Formato de monto $69.990.',
    ],
  },
  HIGH: {
    thinking: 1600,
    answer: 95,
    trace: [
      'Objetivo: estado del pedido 4821. Herramientas disponibles: get_order_status, track_shipment, request_refund.',
      'Plan: 1) get_order_status; 2) si hay tracking y la ETA es hoy o pasada, track_shipment para dar el último evento; 3) no ofrecer reembolso salvo que el usuario lo pida.',
      'Resultado 1: en_ruta, ETA 2026-11-14 (mañana). No hace falta el paso 2.',
      'Reviso reglas: nunca inventar fechas ✓, montos como $69.990 ✓, español neutro ✓.',
      'Redacto en dos frases con el tracking por si quiere seguirlo.',
    ],
  },
}

/* Línea de tiempo (mes índice desde ene-2025 = 0). */
export type LifeBar = { id: string; from: string; to?: string; retired?: boolean; tone: Tone; lane: number; /** fecha de un hito dentro de la barra (p. ej. deprecación en la Gemini API) */ mark?: string }
export const LIFE: LifeBar[] = [
  { id: 'gemini-2.5-pro', from: '2025-06-17', to: '2026-10-20', retired: true, tone: 'system', lane: 0 },
  { id: 'gemini-2.5-flash', from: '2025-06-17', to: '2026-10-20', retired: true, tone: 'system', lane: 1 },
  { id: 'gemini-3.5-flash', from: '2026-05-19', to: '2027-05-19', tone: 'data', lane: 2 },
  { id: 'gemini-3.5-flash-lite', from: '2026-07-21', to: '2027-07-21', tone: 'tool', lane: 3 },
  { id: 'gemini-3.6-flash', from: '2026-07-21', to: '2027-01-28', tone: 'system', lane: 4 },
  { id: 'gemini-3.7-flash', from: '2026-08-13', to: '2027-01-28', tone: 'system', lane: 5 },
  { id: 'gemini-3.8-flash', from: '2026-09-02', to: '2027-09-02', tone: 'data', lane: 6 },
  { id: 'gemini-4-argon', from: '2026-10-13', to: '2027-10-13', tone: 'model', lane: 7, mark: '2026-12-15' },
  { id: 'gemini-4-carbon', from: '2026-11-10', tone: 'model', lane: 8 },
  { id: 'gemini-4-hydrogen', from: '2026-11-12', tone: 'accent', lane: 9 },
  { id: 'gemini-4-neon', from: '2026-11-18', tone: 'model', lane: 10 },
  { id: 'gemini-helium', from: '2026-12-18', tone: 'accent', lane: 11 },
]
export const TODAY = '2026-12-20'
