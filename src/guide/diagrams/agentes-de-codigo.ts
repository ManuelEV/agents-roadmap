import type { IsoSpec } from '../components/iso/types'

/* ══════════════════════ Un harness de código trabajando en el repo de Andes Market ══════════════════════ */

/** Bloque `AGENTS.md` del artículo. */
const AGENTS_MD = `# andes-ops

## Comandos
- Instalar dependencias: \`uv sync\`
- Tests: \`uv run pytest -q\`
- Lint: \`uv run ruff check .\`

## Convenciones
- Montos en CLP como int (sin decimales).
- Las herramientas de negocio viven en andes_ops/tools/.
- Toda regla nueva lleva su test en tests/.
- Umbrales y políticas: andes_ops/policy.py (no los repitas como literales).

## Seguridad
- El sandbox no tiene red ni credenciales: usa los fakes de tests/conftest.py.
- No agregues dependencias ni toques deploy/ o .github/ sin preguntar.
- Reembolsos sobre $50.000 CLP requieren aprobación de un supervisor.`

/** Resultado final del cambio en la herramienta de negocio. */
const REFUNDS_PY = `from andes_ops.clients import refunds_api
from andes_ops.policy import REFUND_POLICY


def request_refund(order_id: str, amount_clp: int, reason: str) -> dict:
    """Solicita un reembolso. Sobre el tope automático queda pendiente
    de aprobación de un supervisor."""
    if amount_clp <= 0:
        return {"status": "rejected", "message": "El monto debe ser positivo."}

    if amount_clp > REFUND_POLICY["auto_approve_max_clp"]:  # 50_000
        return {
            "status": "pending",
            "message": "Requiere aprobación de supervisor.",
            "order_id": order_id,
            "amount_clp": amount_clp,
        }

    return refunds_api.create(order_id, amount_clp, reason)`

/** Tests nuevos: el contrato que el agente debe cumplir. */
const TEST_PY = `from andes_ops.tools.refunds import request_refund


def test_refund_over_threshold_is_pending(fake_refunds_api):
    # Pedido 4821: zapatillas de $69.990, sobre el tope de $50.000
    result = request_refund("4821", 69_990, "producto dañado")
    assert result["status"] == "pending"
    assert fake_refunds_api.created == []        # no se emitió nada


def test_refund_at_threshold_is_automatic(fake_refunds_api):
    result = request_refund("4821", 50_000, "reembolso parcial")
    assert result["status"] == "created"


def test_refund_under_threshold_is_automatic(fake_refunds_api):
    # Pedido 4790: polar de $29.990
    result = request_refund("4790", 29_990, "talla incorrecta")
    assert result["status"] == "created"


def test_non_positive_amount_is_rejected(fake_refunds_api):
    assert request_refund("4790", 0, "x")["status"] == "rejected"`

export const codigoHarness: IsoSpec = {
  id: 'codigo-harness',
  title: 'Un harness de código resolviendo una tarea en el repo de Andes Market',
  summary:
    'Una desarrolladora de Andes Market le pide a su agente de código: "agrega a `request_refund` la regla de aprobación sobre $50.000 CLP, con su test". El **harness** carga las instrucciones del repo, deja que el **modelo** decida cada paso, ejecuta lectura, edición y tests **dentro de un sandbox**, frena en la **puerta de permisos** cuando algo es riesgoso, cuida la ventana de contexto y entrega un **diff para revisión humana**. Los nombres de tools y los formatos de datos son ilustrativos: cada producto usa los suyos.',
  height: 500,
  nodes: [
    { id: 'dev', label: 'Desarrolladora', sub: 'pide y revisa', at: [0, 0], shape: 'person', tone: 'user', icon: 'user', info: 'Escribe la tarea en lenguaje natural, responde cuando el harness pide permiso y revisa el pull request final. El agente no hace merge.' },
    { id: 'agentsmd', label: 'AGENTS.md', sub: 'se carga al inicio', at: [0, -4.2], shape: 'doc', tone: 'protocol', icon: 'scroll', info: 'Archivo Markdown libre en la raíz del repo con comandos de build y test, convenciones y reglas de seguridad. Lo leen Codex, Antigravity, Grok Build, opencode, goose y Claude Code (que además lee su `CLAUDE.md`).' },
    { id: 'skills', label: 'Agent Skills', sub: 'solo name + description', at: [3.4, -4.2], shape: 'doc', tone: 'protocol', icon: 'book', info: 'Carpetas con un `SKILL.md`. Al inicio solo entran el nombre y la descripción de cada una; el cuerpo completo se carga cuando la tarea lo pide (divulgación progresiva).' },
    { id: 'harness', label: 'Harness', sub: 'loop · contexto · hooks', at: [3.4, 0], shape: 'tall', tone: 'agent', icon: 'bot', info: 'El programa que convierte al modelo en agente: arma la ventana de contexto, expone las tools de archivos y terminal, aplica permisos, ejecuta hooks, compacta y lanza subagentes. Repite hasta que el modelo deja de pedir tools.' },
    { id: 'llm', label: 'Modelo', sub: 'decide el siguiente paso', at: [3.4, 3.6], shape: 'sphere', tone: 'model', icon: 'brain', info: 'Recibe la ventana que armó el harness y responde con texto o con llamadas a tools. No toca el repo directamente: todo pasa por el harness.' },
    { id: 'gate', label: 'Permisos', sub: 'permite · pregunta · niega', at: [6.9, -4.2], shape: 'diamond', tone: 'guard', icon: 'shield', info: 'Reglas por tipo de acción: leer y correr tests se permite; agregar dependencias, tocar CI o usar la red se pregunta; borrar fuera del repo se niega.' },
    { id: 'repo', label: 'Repo andes-ops', sub: 'leer · buscar · editar', at: [6.9, 0], shape: 'stack', tone: 'data', icon: 'code', info: 'Una copia de trabajo del repositorio (rama nueva). Las tools de archivos leen, buscan y editan aquí.' },
    { id: 'sandbox', label: 'Sandbox', sub: 'pytest sin red', at: [10.3, 0], shape: 'box', tone: 'infra', icon: 'terminal', info: 'Donde corren los comandos: contenedor, microVM o el aislamiento del sistema operativo (Seatbelt, bubblewrap). Sin red de salida y sin credenciales de producción.' },
    { id: 'sub', label: 'Subagente', sub: 'contexto limpio', at: [6.9, 3.6], shape: 'box', tone: 'agent', icon: 'search', info: 'Un agente hijo con su propia ventana: explora a fondo y devuelve solo un resumen corto. El detalle no ensucia la ventana del agente principal.' },
    { id: 'pr', label: 'Pull request', sub: 'diff para revisión', at: [10.3, 3.6], shape: 'doc', tone: 'neutral', icon: 'branch', info: 'El entregable: un diff pequeño con descripción, tests y lo que el agente no pudo verificar. La revisión y el merge son humanos.' },
  ],
  edges: [
    { from: 'dev', to: 'harness' },
    { from: 'agentsmd', to: 'harness', route: 'z' },
    { from: 'skills', to: 'harness', route: 'z' },
    { from: 'harness', to: 'llm', route: 'z' },
    { from: 'harness', to: 'repo' },
    { from: 'repo', to: 'sandbox' },
    { from: 'harness', to: 'gate', route: 'z', dashed: true },
    { from: 'harness', to: 'sub', route: 'z', dashed: true },
    { from: 'harness', to: 'pr', route: 'z' },
  ],
  zones: [{ id: 'aislado', label: 'Entorno aislado', from: [5.5, -1.5], to: [11.7, 1.5], tone: 'infra' }],
  code: {
    agents: { title: 'AGENTS.md', lang: 'text', source: AGENTS_MD },
    refunds: { title: 'andes_ops/tools/refunds.py', lang: 'python', source: REFUNDS_PY },
    test: { title: 'tests/test_refunds.py', lang: 'python', source: TEST_PY },
  },
  steps: [
    {
      title: '1 · La tarea',
      body: 'La desarrolladora escribe la tarea en el terminal o en el editor. Es una tarea buena para un agente: acotada, en un solo módulo y **verificable con tests**.',
      flows: ['dev>harness'],
      data: {
        title: 'prompt de la tarea',
        lang: 'text',
        content: 'Agrega a request_refund la regla de aprobación: sobre $50.000 CLP el\nreembolso queda "pending" para un supervisor y no se emite. Usa el umbral\nde policy.py y agrega tests para 4821 ($69.990) y 4790 ($29.990).',
      },
    },
    {
      title: '2 · Instrucciones del repo',
      body: 'Antes de la primera llamada al modelo, el harness carga el `AGENTS.md` de la raíz. Ahí el equipo dejó cómo se corren los tests, dónde viven los umbrales y qué no se toca. Es contexto que viaja en cada turno: por eso es corto.',
      flows: ['agentsmd>harness'],
      code: { file: 'agents', hl: ['uv run pytest -q', 'andes_ops/policy.py', 'El sandbox no tiene red', 'No agregues dependencias'] },
    },
    {
      title: '3 · Skills por divulgación progresiva',
      body: 'De cada skill solo entran el `name` y la `description`. El modelo ve que la tarea coincide con `tests-con-fakes` y pide activarla: recién entonces el harness carga su `SKILL.md` completo. Las otras dos no gastan más tokens.',
      flows: ['skills>harness', 'harness>llm'],
      data: {
        title: 'lo que entra de cada skill (frontmatter)',
        lang: 'yaml',
        content: `- name: tests-con-fakes
  description: Cómo escribir tests de herramientas de negocio con los fakes de conftest.py, sin red ni credenciales.
- name: migraciones-db
  description: Pasos para crear y probar una migración de la base de pedidos.
- name: release-notes
  description: Formato de las notas de versión de andes-ops.
# Activada: tests-con-fakes → se carga su SKILL.md completo`,
        hl: ['name: tests-con-fakes', 'Activada'],
      },
    },
    {
      title: '4 · Leer y buscar',
      body: 'El modelo no conoce el repo: lo explora con tools. Busca `request_refund`, lee el archivo y el módulo de políticas. El harness ejecuta cada llamada sobre la copia de trabajo y devuelve el resultado, recortado si es largo.',
      flows: ['llm>harness', 'harness>repo'],
      data: {
        title: 'turnos del loop (nombres de tools ilustrativos)',
        messages: [
          { role: 'assistant', note: 'turno 1', content: [{ type: 'text', text: 'Busco dónde se define request_refund y dónde está el umbral.' }, { type: 'tool_use', id: 'tu_01', name: 'grep', input: { pattern: 'request_refund|auto_approve', path: '.' } }] },
          { role: 'tool', content: [{ type: 'tool_result', tool_use_id: 'tu_01', content: 'andes_ops/tools/refunds.py:5: def request_refund(...)\nandes_ops/policy.py:3: REFUND_POLICY = {"auto_approve_max_clp": 50_000, ...}\ntests/conftest.py:12: def fake_refunds_api(monkeypatch):' }] },
          { role: 'assistant', note: 'turno 2', content: [{ type: 'tool_use', id: 'tu_02', name: 'read_file', input: { path: 'andes_ops/tools/refunds.py' } }] },
        ],
        hl: [0, 1],
      },
    },
    {
      title: '5 · Editar',
      body: 'Con el contexto justo, el modelo pide dos ediciones: la regla en `refunds.py`, leyendo el umbral de `REFUND_POLICY` como pide el AGENTS.md, y un archivo de tests nuevo. Un *hook* del harness corre el linter después de cada edición.',
      flows: ['llm>harness', 'harness>repo'],
      code: { file: 'refunds', hl: ['REFUND_POLICY', 'if amount_clp > REFUND_POLICY', '"status": "pending"'] },
    },
    {
      title: '6 · Correr los tests en el sandbox',
      body: 'El harness ejecuta `uv run pytest -q` **dentro del sandbox**, sin red. Un test falla: el modelo escribió el test contra la API real de reembolsos. El error vuelve al modelo como resultado de la tool; es la señal que necesita para corregir.',
      flows: ['harness>sandbox'],
      data: {
        title: 'salida de la tool bash',
        lang: 'text',
        content: `$ uv run pytest -q
F...                                                    [100%]
FAILED tests/test_refunds.py::test_refund_at_threshold_is_automatic
  ConnectionError: refunds.andes.internal: network is disabled
1 failed, 3 passed in 0.41s`,
        hl: ['network is disabled', '1 failed'],
      },
    },
    {
      title: '7 · Puerta de permisos',
      body: 'Para "arreglarlo", el modelo propone instalar una librería de mocks HTTP. Agregar dependencias requiere red y cambia el lockfile: la regla dice **preguntar**. La desarrolladora niega y señala el fake que ya existe. El agente sigue con esa instrucción.',
      flows: ['harness>gate', 'gate>dev'],
      data: {
        title: 'solicitud de permiso (forma ilustrativa)',
        lang: 'json',
        content: JSON.stringify(
          {
            tool: 'bash',
            command: 'uv add --dev responses',
            rule: { match: 'uv add *', decision: 'ask' },
            reason: 'agrega una dependencia y necesita red',
            answer: { decision: 'deny', message: 'Usa el fixture fake_refunds_api de conftest.py' },
          },
          null,
          2,
        ),
        hl: ['"decision": "ask"', '"decision": "deny"', 'fake_refunds_api'],
      },
    },
    {
      title: '8 · Compactar y delegar',
      body: 'La ventana ya carga varias lecturas y salidas de pytest. El harness **limpia resultados viejos** y resume. Antes de cerrar, delega a un **subagente** con contexto limpio: "¿quién más llama a `request_refund` asumiendo que siempre emite?". El subagente recorre el repo y devuelve solo un resumen.',
      flows: ['harness>sub', 'sub>repo'],
      data: {
        title: 'resumen que devuelve el subagente',
        lang: 'text',
        content: `Llamadores de request_refund: 2
- andes_ops/agent.py: lo expone como tool de Andi. Ya maneja
  status "pending" (avisa a la clienta que un supervisor revisará).
- scripts/backfill_refunds.py: asume status "created" y escribe en
  la planilla diaria. Con la regla nueva registraría montos > $50.000
  como emitidos. No lo modifiqué: queda anotado para el PR.`,
        hl: ['scripts/backfill_refunds.py', 'No lo modifiqué'],
      },
    },
    {
      title: '9 · Tests en verde y PR para revisión',
      body: 'Con el fixture correcto, los cuatro tests pasan. El harness crea una rama y abre un **pull request** pequeño con la descripción, los tests y el riesgo que encontró el subagente. La revisión y el merge son de la desarrolladora.',
      flows: ['harness>pr', 'pr>dev'],
      code: { file: 'test', hl: ['def test_refund_over_threshold_is_pending', 'assert fake_refunds_api.created == []'] },
      data: {
        title: 'descripción del pull request',
        lang: 'text',
        content: `feat(refunds): aprobación de supervisor sobre $50.000 CLP

- request_refund devuelve status "pending" sobre
  REFUND_POLICY["auto_approve_max_clp"] y no llama a la API.
- 4 tests nuevos: sobre, igual y bajo el tope; monto 0.
- uv run pytest -q → 4 passed · ruff sin errores.

Para revisar: scripts/backfill_refunds.py asume "created";
no lo cambié porque está fuera del alcance de la tarea.`,
        hl: ['4 passed', 'Para revisar'],
      },
    },
  ],
}
