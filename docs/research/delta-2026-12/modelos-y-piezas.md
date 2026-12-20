# Delta diciembre 2026: plataformas OpenAI y Anthropic, computer use, voz, coding agents, sandboxes y memoria

> Hechos verificados el **2026-12-20** con WebSearch/WebFetch/curl sobre fuentes primarias (docs oficiales, blogs oficiales, PyPI/npm). Cada dato lleva URL y, entre paréntesis, la fecha visible en la página ("s/f" = la página no muestra fecha; se consultó el 2026-12-20). "(no verificado)" = solo confirmado en fuente secundaria. Precios en US$ por 1M de tokens salvo indicación.
>
> Lo que el sitio ya decía (base 31-10 / 15-11-2026): `openai-agents` 0.24.0, `claude-agent-sdk` 0.2.176–0.2.182, Agent Builder con apagado anunciado para el 30-11-2026, y los ids de modelos vistos por AI Gateway (`claude-fable-5.2`, `gpt-6-astra`, `gpt-6.1-sol`…). Este documento actualiza y amplía eso.

## 1. Plataforma de OpenAI para agentes

### Modelos vigentes (página de modelos y precios, s/f, consultadas 2026-12-20)

| Id | Para qué (texto de OpenAI) | Input | Input en caché | Output | Lanzado |
|---|---|---|---|---|---|
| `gpt-6.3-astra` | "Our flagship model for your hardest projects" | 8.00 | 0.40 | 40.00 | 2026-12-11 |
| `gpt-6.2-sol` | "Our go-to model for everyday work, from coding to powering agents at scale" | 2.00 | 0.10 | 10.00 | 2026-11-17 |
| `gpt-6.1-terra` | "fast, efficient model for visual reasoning, precise computer use…" | 1.00 | 0.05 | 5.00 | 2026-10-26 |
| `gpt-6-luna` | "most efficient model for focused, high-volume tasks" | 0.10 | 0.01 | 0.50 | 2026-09-22 |

- Los cuatro: contexto 1.05M, salida máx. 128K, tools Functions / Web search / File search / Computer use. Sobre 272K tokens de entrada rige tarifa de contexto largo (p. ej. `gpt-6.3-astra` 16 / 60). https://developers.openai.com/api/docs/models · https://developers.openai.com/api/docs/pricing
- Anteriores aún listados con precio: `gpt-6.2-astra` (8/40), `gpt-6-astra` (10/50), `gpt-6.1-sol` y `gpt-6-sol` (2/10), familia `gpt-5.6-*`. https://developers.openai.com/api/docs/pricing
- Línea de tiempo (changelog de la API): GPT-6 Astra 03-09-2026 (quita `none` en reasoning effort, temperature/top-p personalizados y logprobs; "Tool calling requires the Responses API") · GPT-6 Sol y Luna 22-09 · GPT-6.1 Sol 29-09 · GPT-6.1 Terra 26-10 · GPT-6.2 Astra y Sol 17-11 · GPT-6.3 Astra 11-12 (acepta audio directo, tool `video_read`, *persistent reasoning* en beta: hasta 24 h por turno). https://developers.openai.com/api/docs/changelog
- GPT-6.3 Astra, cifras del propio anuncio: Terminal-Bench 4.1 = 67.3% (Claude Opus 5.5 y Claude Fable 5.2: 65.8%; Gemini 4 Neon: 61.2%); AA Intelligence Index v5.0.2 = 64.0 (Fable 5.2: 64.8). https://openai.com/index/introducing-gpt-6-3-astra/ (s/f; lanzamiento API 2026-12-11)
- Modalidades de precio: Batch ≈ 50%; *background* con ventana de 2 h (−30%) u 8 h (−40%) en beta desde 17-11-2026; Flex se retira (los modelos nuevos no lo soportan); **Ultrafast** (más caro: `gpt-6.2-sol` 6/30, `gpt-6.2-astra` 24/120, precio promocional hasta 28-02-2027); caché de prompts de 12 h (escritura a 2.5× el input, desde 20-10-2026). https://developers.openai.com/api/docs/pricing · https://developers.openai.com/api/docs/changelog
- Modelos especializados: `gpt-6-cyber` (05-11-2026) y GPT-Rosalind (ciencias de la vida) con acceso restringido; imagen `gpt-image-2.6-sunburst` / `-flare` (04-11-2026). https://developers.openai.com/api/docs/models

### Tres caminos para construir agentes (guía oficial, s/f)
- **Agents API**: OpenAI ejecuta el agente con el *harness* de Codex administrado ("Long-running tasks where OpenAI manages the agent and saves its progress"). **Agents SDK**: el loop corre en tu aplicación. **Responses API**: control directo. **ChatKit**: UI de chat embebible. https://developers.openai.com/api/docs/guides/agents
- **Agents API** (beta pública desde 10-09-2026; los ejemplos usan el header `OpenAI-Beta: agents=v1` y `beta.agents`): "OpenAI manages sessions, orchestration, context compaction, and recovery". Recursos: agentes y sesiones (con eventos/ítems). Sandbox: alojado por OpenAI, `self_hosted` o ninguno. Capacidades: compactación automática, multi-agente (`multi_agent`, `max_concurrent_subagents`), *programmatic tool calling*, MCP, skills, *steering* a mitad de tarea. Cobro: tokens del modelo + tools + contenedores a tarifa estándar. https://developers.openai.com/api/docs/guides/agents-api
- Novedades de la Agents API por fecha (changelog): computer use 29-09 · sandboxes precalentables y cómputo cobrado solo en turnos activos 09-10 · automatizaciones programadas (una vez o recurrentes; el agente puede agendar sus propios seguimientos) 23-10 · revisión automática (un modelo aprueba o rechaza tool calls y permisos) y actualización de tools en sesiones existentes 30-10 · **evaluación de resultados** (un evaluador separado revisa el trabajo y puede pedir correcciones) 14-12-2026. https://developers.openai.com/api/docs/changelog
- "Bedrock Managed Agents, powered by OpenAI" (con Amazon, para correr agentes OpenAI dentro de AWS) se anunció en DevDay; el recap no indica estado. https://openai.com/index/devday-2026-recap/ (2026-09-29)

### Responses API y tools incorporadas (s/f)
- Tools con `type` documentado: `web_search`, `file_search`, `tool_search` (carga diferida de definiciones; requiere `gpt-5.4` o posterior), `function`, `mcp` (servidores MCP remotos), `namespace`. Sin `type` visible en la página índice: Skills (paquetes versionados para el shell alojado), Shell (contenedores alojados o runtime propio), Computer use, Video understanding, Image generation, Programmatic Tool Calling (el modelo escribe JavaScript que orquesta tool calls). https://developers.openai.com/api/docs/guides/tools
- Precio de tools: web search US$10 por 1.000 llamadas + tokens; file search US$2.50 por 1.000 llamadas y US$0.10/GB-día (1 GB gratis); contenedores (Hosted Shell, Code Interpreter) 1 GB US$0.03 / 4 GB US$0.12 / 16 GB US$0.48 / 64 GB US$1.92 por sesión de 20 min. https://developers.openai.com/api/docs/pricing
- Septiembre 2026: tool calling asíncrono, *steering* a mitad de turno por WebSocket y cambio de reasoning effort a mitad de conversación (03-09). **Decisions API** (preguntas con conjunto fijo de respuestas, sobre GPT-6 Luna, para clasificar/rutear/elegir el siguiente paso de un agente): beta 06-10, GA 22-10-2026. https://developers.openai.com/api/docs/changelog

### Deprecaciones que afectan contenido de agentes (página de deprecaciones, s/f)
- **Agent Builder: apagado el 30-11-2026** (aviso 03-06-2026; reemplazo: Agents SDK o ChatGPT Workspace Agents). **Evals API y dashboard, Datasets, prompt optimizer y graders: apagados 30-11-2026** (reemplazo sugerido: Promptfoo). `/v1/prompts`: 30-11-2026. **Assistants API: apagada 26-08-2026** (reemplazo: Responses + Conversations API). API de fine-tuning self-serve: apagada 15-12-2026. Videos API / Sora 2: 24-09-2026. `computer-use-preview`: 23-07-2026 (reemplazo `gpt-5.6-terra`). `gpt-5`, `o3`: 11-12-2026. `gpt-4o`, `gpt-4.1` y minis: 14-01-2027. https://developers.openai.com/api/docs/deprecations
- **ChatKit sigue disponible**: UI embebible (adjuntos, widgets, tool calls) que ahora se conecta a tu propio servidor (ChatKit Python SDK), que a su vez puede usar un agente del Agents SDK; las apps que usaban *workflow ids* de Agent Builder deben migrar. https://developers.openai.com/api/docs/guides/chatkit (s/f)

### Agents SDK
- Python `openai-agents` **0.28.0** (PyPI, 2026-12-18); TypeScript `@openai/agents` **0.24.0** (npm, 2026-12-18). Sigue pre-1.0 ("The leading `0` indicates the SDK is still evolving rapidly"). 0.28.0 exige `openai>=3.48,<4`; los pipelines de voz usan por defecto `gpt-realtime-2.1-mini` para síntesis y las sesiones realtime `gpt-live-transcribe` para transcripción. SDK base: `openai` 3.74.1 (PyPI, 2026-12-18). https://pypi.org/project/openai-agents/ · https://openai.github.io/openai-agents-python/release/
- Helpers de computer use en el SDK: `ComputerToolset` (capturas + mouse/teclado) y `BrowserToolset` (lectura de página y controles). https://developers.openai.com/api/docs/guides/tools-computer-use

### Voz: Realtime API y Live API (detalle en §4)
- Dos familias: **GPT-Realtime** (`gpt-realtime-2.1`, `gpt-realtime-2.1-mini`: speech-to-speech con razonamiento y tools; WebRTC en navegador, WebSocket en servidor; interfaz GA) y **GPT-Live** (`gpt-live-1.2`: "Full-duplex voice model with live video input", con backend delegado). https://developers.openai.com/api/docs/guides/realtime · https://developers.openai.com/api/docs/models
- Fechas: GPT-Live-1 GA 10-09-2026 · SIP saliente por la Live API para todas las organizaciones 02-11 · GPT-Live-1.1 y modo *standby* en WebRTC 19-11 · **GPT-Live-1.2** (video en vivo durante la llamada, 10 voces nuevas, ajuste `speech_eagerness`) 18-12-2026. https://developers.openai.com/api/docs/changelog

### Codex
- Superficies: Codex CLI, extensión de IDE, app de escritorio/móvil/web de ChatGPT y Codex Cloud. CLI `@openai/codex` **0.179.0** (2026-12-17); los chats nuevos usan **GPT-6.3 Astra** por defecto en cuentas elegibles; soporta skills (`$` para elegir), plugins, MCP (`/mcp login`), subagentes (`codex exec --json` reporta su actividad), tareas programadas y vista `/agents`. https://learn.chatgpt.com/docs/changelog (2026-12-17) · https://www.npmjs.com/package/@openai/codex
- DevDay 2026: Codex en la nube con entornos de desarrollo compartidos y reutilizables; CLI renovado (voz, vista `/agents`); Code Review para PRs de GitHub y MRs de GitLab; Codex Security Cloud. https://openai.com/index/devday-2026-recap/ (2026-09-29)

### ChatGPT como plataforma de agentes
- **DevDay 2026 (29-09-2026)**, más de 20 anuncios: **Dots** (agentes siempre activos que asumen responsabilidades continuas; Pro y Business Premium, beta en Enterprise/Edu), **ChatGPT Space** (espacio de trabajo compartido entre personas, ChatGPT y Dots), Pages, plan **Pro 500**, Ultrafast, Decisions API, Agents API con computer use, "Sign in with ChatGPT" (16 socios), OpenAI Marketplace. https://openai.com/index/devday-2026-recap/ (2026-09-29)
- **Plugins / Apps SDK**: el Apps SDK (lanzado 06-10-2025, construido sobre MCP) evolucionó a "plugins": ChatGPT es "fully compatible with the MCP Apps spec" (22-02-2026) y las integraciones aprobadas se distribuyen también como plugins de Codex (25-03-2026). DevDay sumó extensiones de plugin (paneles, visores), Plugin Creator y "MCP events" para disparar automatizaciones. Última entrada del changelog: orígenes de widget generados (30-11-2026). https://developers.openai.com/plugins/changelog · https://openai.com/index/devday-2026-recap/
- **ChatGPT Atlas fue retirado**: "ChatGPT Atlas has been retired and no longer receives updates" (https://help-lb.openai.com/en/articles/20001371-evolving-atlas-into-chatgpt-for-browser-based-agentic-work, s/f). Según prensa, el anuncio fue el 09-07-2026 con fecha límite 09-08-2026, y la navegación agéntica pasó a la app de escritorio de ChatGPT (navegador integrado + navegador en la nube) y a una extensión de Chrome (no verificado: https://techcrunch.com/2026/07/09/openai-is-shutting-down-atlas-but-its-ai-browser-ambitions-are-still-growing/).

## 2. Plataforma de Anthropic para agentes

### Modelos vigentes (página de modelos, s/f, consultada 2026-12-20)

| Id (API) | Para qué (texto de Anthropic) | Input | Output | Lanzado |
|---|---|---|---|---|
| `claude-fable-5-2` | "demanding reasoning and long-horizon agentic work" | 8 | 40 | 2026-11-09 |
| `claude-opus-5-5` | "long-running agentic coding and knowledge work" (recomendado para empezar) | 4 | 20 | 2026-09-22 |
| `claude-sonnet-5-5` | "The best combination of speed and intelligence" | 2 | 10 | 2026-09-28 |
| `claude-haiku-5-5` | alto volumen y baja latencia (clasificar, extraer, rutear) | desde 0.10 | desde 0.50 | 2026-10-07 |

- Los cuatro: contexto 1M, salida máx. 128K, *adaptive thinking* (siempre activo en Fable y Opus), corte de conocimiento jun-2026. Ids sin fecha = snapshot fijo. En Bedrock: `global.anthropic.claude-fable-5-2`, `anthropic.claude-opus-5-5`, etc. Batch −50%; lectura de caché a 10% del input (2.5% en Fable 5.1/5.2; 5% en Opus 5.5 y Sonnet 5.5). https://platform.claude.com/docs/en/about-claude/models/overview
- `claude-mythos-5-2`: mismo precio, solo para organizaciones verificadas (Cyber Verification Program). Fable 5.2 y Mythos 5.2 son el mismo modelo base; Fable lleva salvaguardas de ciber y biología. https://www.anthropic.com/claude-fable-and-mythos-5-2 (2026-11-09)
- **Fast mode** (`speed: "fast"`): Fable 5.2 a 16 / 80, hasta 2.5× más tokens de salida por segundo (09-11-2026); GA en Opus 5.5 desde 15-10-2026. https://platform.claude.com/docs/en/release-notes/overview
- Cambios que rompen código al migrar a la generación 5.5/5.2: no se puede desactivar el thinking (se regula con `effort`); `tool_choice` `any`/`tool` devuelven 400 (usar `auto` + *strict tool use*); `temperature`/`top_p`/`top_k` y prefill pueden dar 400 en Haiku 5.5; computer use exige `computer_toolset_20260801` (salvo en Bedrock); los bloques de thinking quedan ligados a modelo, conversación y cuenta. https://platform.claude.com/docs/en/release-notes/overview (entradas 22-09, 28-09, 07-10 y 09-11-2026)
- Retiros: Claude Sonnet 4.5 retirado de la API el 30-11-2026; Claude Opus 4.5 se retira el 22-01-2027. https://platform.claude.com/docs/en/release-notes/overview
- Cifras del anuncio de Fable 5.2 (propias de Anthropic; orden Fable 5.2 / Opus 5.5 / GPT-6 Astra / Gemini 4 Carbon): FrontierCode 2.0 49.1 / 45.5 / 42.8 / 41.1% · FrontierSWE v2 69.9 / 62.3 / 65.5 / 61.2% · **OSWorld 2.1 89.3 / 87.2 / 79.5 / 81.5%** · Remote Labor Index 41.3 / 21.3 / 20.8% / — · AutomationBench 51.4 / 42.5 / 41.4 / 53.9%. https://www.anthropic.com/claude-fable-and-mythos-5-2 (2026-11-09)

### Tools de la API (Tool reference, s/f)

| Tool | `type` vigente | Dónde corre | Header beta |
|---|---|---|---|
| Web search | `web_search_20260318` | servidor | — |
| Web fetch | `web_fetch_20260318` | servidor | — |
| Code execution | `code_execution_20260521` | servidor | — |
| Tool search | `tool_search_tool_regex_20251119`, `tool_search_tool_bm25_20251119` | servidor | — |
| MCP connector | `mcp_toolset` | servidor | `mcp-client-2026-11-21` |
| Advisor | `advisor_20260301` | servidor | `advisor-tool-2026-03-01` |
| Memory | `memory_20250818` | cliente | — |
| Bash | `bash_20250124` | cliente | — |
| Text editor | `text_editor_20250728` | cliente | — |
| Computer use | `computer_toolset_20260801` | cliente | — |
| Browser use | `browser_toolset_20260801` | cliente | — |
| Wait (async tools) | `wait_20261101` | cliente | — |

- Fuente: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference
- **Computer use**: una entrada `{"type": "computer_toolset_20260801"}` da 17 tools miembro (`screenshot`, `left_click`, `type`, `zoom`…); tu aplicación ejecuta cada llamada en un entorno que controlas; estable en todas las plataformas; no disponible dentro de Managed Agents. https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool
- **Browser use**: Claude navega y actúa en un navegador que corre tu aplicación, tanto por estructura (árbol de accesibilidad, elementos, formularios, pestañas) como por capturas y coordenadas. Desde Python SDK 1.12.0 / TypeScript SDK 0.132.0 (07-10-2026) hay clases beta que ejecutan el loop, políticas de URL/archivos y callback de aprobación. https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool · https://platform.claude.com/docs/en/release-notes/overview
- **Memory tool**: del lado cliente; Claude pide operaciones de archivo bajo `/memories` y tu aplicación las ejecuta sobre el almacenamiento que elijas; revisa su directorio de memoria antes de empezar una tarea. https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- **Programmatic tool calling** (estable): Claude escribe código que llama a tus tools dentro del contenedor de code execution (requiere `code_execution_20260120` o posterior), ahorrando idas y vueltas y tokens. https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling
- **Advisor tool** (beta): un modelo ejecutor rápido consulta a un modelo asesor más capaz a mitad de generación. https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool
- **Async tools** (09-12-2026): respondes una tool lenta con `tool_result` de `status: "running"`, Claude sigue trabajando y entregas el resultado después. **Imágenes desde tools MCP** en el MCP connector (beta, 18-12-2026). **Tools definidas dentro de un mensaje de sistema a mitad de conversación** sin invalidar la caché (beta `inline-tools-2026-09-15`, 22-09-2026). https://platform.claude.com/docs/en/release-notes/overview
- **Gestión de contexto**: *context editing* (`clear_tool_uses_20250919`, `clear_thinking_20251015`; header `context-management-2025-06-27`) borra por regla resultados de tools o thinking antiguos; *compaction* resume en el servidor los turnos viejos (por umbral de tokens o **a demanda** con header `compact-2026-09-04`, desde 14-09-2026; ambas en beta). https://platform.claude.com/docs/en/build-with-claude/context-editing · https://platform.claude.com/docs/en/build-with-claude/compaction
- **Agent Skills** (estable en la API): carpetas con instrucciones, metadatos y recursos opcionales que Claude carga a demanda; Anthropic provee skills de PowerPoint, Excel, Word y PDF. https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- Precios de tools: web search US$10 por 1.000 búsquedas; code execution con 1.550 horas gratis al mes por organización y luego US$0.05 por hora por contenedor. https://platform.claude.com/docs/en/about-claude/pricing

### Claude Managed Agents (beta, header `managed-agents-2026-04-01`)
- "Pre-built, configurable agent harness that runs in managed infrastructure". Cuatro conceptos: **Agent** (modelo, prompt, tools, MCP, skills), **Environment** (sandbox en la nube de Anthropic o autoalojado), **Session**, **Events** (SSE). Tools incorporadas: bash, archivos (read/write/edit/glob/grep), web search y fetch, MCP. Disponible en Claude API, Amazon Bedrock (beta desde 01-12-2026), Claude Platform on AWS y Google Cloud (Anthropic managed). No elegible para ZDR ni HIPAA. https://platform.claude.com/docs/en/managed-agents/overview
- Precio: tokens + **US$0.08 por hora de sesión** en estado `running` (reemplaza el cobro por hora de contenedor). https://platform.claude.com/docs/en/about-claude/pricing
- Piezas: **memory stores** (beta; memorias por ruta, cada cambio crea una versión inmutable) · **Dreams** (research preview; Claude revisa sesiones pasadas para curar la memoria sin modificar el store original) · **outcomes** (beta; defines qué es "terminado" y un *grader* con contexto separado evalúa contra una rúbrica) · **dynamic workflows** (beta desde 09-10-2026: el agente escribe un programa que corre muchos agentes por fases) · despliegues programados (cron) · política de permisos `auto` (10-09-2026; para custom tools desde 09-12). https://platform.claude.com/docs/en/managed-agents/memory · https://platform.claude.com/docs/en/managed-agents/dreams · https://platform.claude.com/docs/en/managed-agents/define-outcomes · https://platform.claude.com/docs/en/release-notes/overview
- Nov–dic 2026: **Managed Agents autoalojado** (todo el servicio en tu infraestructura; 12-11) · proveedor de **Terraform** `anthropics/anthropic` en beta (03-12) · **workload authorization grants** (identidad de agente: llama a un servidor MCP protegido por OAuth "como sí mismo", sin secretos; beta 08-12) · async tools en sesiones (09-12). `ant apply` (CLI 1.30.0, 03-09) gestiona agentes, entornos, skills y memory stores como código. https://platform.claude.com/docs/en/release-notes/overview
- Endurecimiento contra exfiltración (07-10-2026): en Managed Agents `web_fetch` solo abre URLs que ya aparecieron en la sesión (mensaje del usuario, resultado de búsqueda o página previa); con red `limited`, `allowed_hosts` también aplica a `web_search` y `web_fetch`. https://platform.claude.com/docs/en/release-notes/overview

### Claude Agent SDK y Claude Code
- `claude-agent-sdk` **0.2.200** (PyPI, 2026-12-18) · `@anthropic-ai/claude-agent-sdk` **0.3.353** (npm, 2026-12-18) · `@anthropic-ai/claude-code` **2.1.353** (npm, 2026-12-18) · SDK cliente `anthropic` 2.23.0 (PyPI, 2026-12-18). https://pypi.org/project/claude-agent-sdk/ · https://www.npmjs.com/package/@anthropic-ai/claude-code
- Cuatro formas de usar Claude como agente según quién corre el loop: Client SDK (tu loop), Agent SDK (Claude Code como librería, en tu proceso), CLI de Claude Code, y Managed Agents (alojado). https://code.claude.com/docs/en/agent-sdk/overview (s/f)
- **Claude Code**: "agentic coding tool that reads your codebase, edits files, runs commands"; superficies: terminal, VS Code, JetBrains, app de escritorio, web (claude.ai/code) y móvil; integra GitHub Actions, GitLab CI/CD, Slack (Claude Tag) y Chrome. Lee `CLAUDE.md` y también **`AGENTS.md`** si el repo ya lo tiene; skills, hooks, MCP, plugins, subagentes, *agent view*, *agent teams* y *dynamic workflows*. https://code.claude.com/docs/en/overview (s/f)
- **Sesiones en la nube** ("Claude Code on the web"): corren en infraestructura de Anthropic (o entorno autoalojado), siguen aunque cierres el laptop; planes Pro, Max, Ultra, Team y Enterprise; sin cobro aparte por la VM; `claude --cloud` crea una sesión y `--teleport` la trae al terminal; las credenciales de GitHub no entran a la VM (pasan por un proxy); auto-fix de pull requests. **Tareas programadas en la nube** (antes "routines") por horario, llamada de API o evento de GitHub. https://code.claude.com/docs/en/claude-code-on-the-web · https://code.claude.com/docs/en/routines (s/f)
- Computer use desde el CLI: macOS 14+, planes Pro/Max/Ultra y beta pública en Team/Enterprise (v2.1.336+). https://code.claude.com/docs/en/computer-use (s/f)
- **Claude in Chrome**: GA el **26-08-2026** en todos los planes pagos; actúa en tu navegador con tus sesiones iniciadas y ya puede hacerlo de forma autónoma (un clasificador revisa cada acción). Tasa de éxito de ataques de prompt injection publicada: 17.6% contra Opus 4.5 y 3.8% contra Opus 5 sin salvaguardas adicionales; con sondas + clasificador, 0% contra Sonnet 5 y Opus 5 y 0.3% contra Fable 5. No corre en otros navegadores Chromium ni en móvil. https://claude.com/blog/claude-in-chrome-generally-available (2026-08-26)

## 3. Computer use y agentes de navegador

### Cómo funciona el loop (captura → acción)
- OpenAI (tool `{ type: "computer" }` de la Responses API): 1) la petición habilita la tool y describe la tarea; 2) el modelo devuelve un `computer_call` con un arreglo ordenado de `actions` (`click`, `double_click`, `drag`, `move`, `scroll`, `keypress`, `type`, `wait`, `screenshot`); 3) tu aplicación las ejecuta en el navegador o sistema operativo; 4) devuelve un `computer_call_output` con una captura (`computer_screenshot`); 5) se repite con `previous_response_id` hasta que no haya más `computer_call`. Un `completed` en la llamada significa que el modelo terminó de generarla, no que tu app la ejecutó. https://developers.openai.com/api/docs/guides/tools-computer-use (s/f)
- Alternativas que la misma guía ofrece: que el modelo escriba código (Playwright / PyAutoGUI) en un entorno persistente (camino recomendado para GPT-6 Astra), tools propias o MCP, y la Decisions API cuando la app ya conoce todas las acciones permitidas. Misma fuente.
- Anthropic: el toolset `computer_toolset_20260801` entrega 17 tools miembro; por cada bloque `tool_use` tu app ejecuta la acción y responde con un `tool_result` (imagen solo para `screenshot` y `zoom`); las coordenadas van en píxeles de la captura completa; `zoom` permite leer texto pequeño a resolución completa. https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool (s/f)
- Dos formas de "ver" una página: capturas + coordenadas (visión) o estructura (árbol de accesibilidad / DOM). El `browser_toolset_20260801` de Anthropic combina ambas; Playwright MCP usa por defecto snapshots del árbol de accesibilidad y deja el modo visión como opción. https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool · https://playwright.dev/mcp/snapshots (s/f)

### Ofertas de los proveedores de modelos
- **OpenAI**: tool `computer` en Responses API y, desde 29-09-2026, en la Agents API; `gpt-6.1-terra` es el modelo descrito para "precise computer use"; helpers `ComputerToolset` / `BrowserToolset` en el SDK. https://developers.openai.com/api/docs/models · https://developers.openai.com/api/docs/changelog
- **Anthropic**: computer use y browser use como toolsets de cliente (estables); en producto: Claude in Chrome (GA 26-08-2026), computer use en la app de escritorio y en el CLI de Claude Code (macOS). Ver §2.
- **Google (Gemini API)**: tool `computer_use` con `environment` `"browser"`, `"mobile"` o `"desktop"`; ya no hay modelo aparte: lo soportan `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-helium`, `gemini-3.8-flash`, `gemini-3.5-flash-lite` y `gemini-3-flash-preview`. Seguridad: `safety_decision` (p. ej. `require_confirmation`) con `safety_acknowledgement`, políticas como `FINANCIAL_TRANSACTIONS` o `ACCOUNT_CREATION`, y `enable_prompt_injection_detection` opcional (por defecto `false`). https://aistudio.google.com/docs/computer-use (s/f; `ai.google.dev/gemini-api/docs/computer-use` redirige ahí)
- Google en consumo: **auto browse en Chrome** es "experimental", solo escritorio, EE. UU. e India, en inglés, con planes Google AI Plus/Pro/Ultra; pide confirmación antes de enviar formularios o comunicaciones y entrega el control al usuario en pagos y creación de cuentas. https://support.google.com/chrome/answer/16821166?hl=en (s/f). Project Mariner habría cerrado el 04-05-2026 (no verificado).
- **Amazon Nova Act**: GA desde 02-12-2025, solo en US East (N. Virginia); cobro de US$4.75 por hora de agente; modelo Nova 2 Lite personalizado (datos por resumen de búsqueda de https://aws.amazon.com/about-aws/whats-new/2025/12/build-automate-production-ui-workflows-nova-act y https://aws.amazon.com/nova/pricing; sin novedades 2026 encontradas). **AgentCore Browser**: navegador administrado `aws.browser.v1` con Live View y perfiles de navegador (06-02-2026). https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/browser-tool.html
- **Microsoft**: computer use en Copilot Studio GA el 13-05-2026 (modelos de OpenAI y Anthropic, credenciales en Azure Key Vault, listas de sitios permitidos, DLP, puntos de aprobación humana). https://techcommunity.microsoft.com/blog/copilot-studio-blog/computer-using-agents-in-microsoft-copilot-studio-are-now-generally-available/4519427 (2026-05-13). En Foundry, la **Browser Automation tool** (sobre Playwright Workspaces) es GA desde 19-10-2026 (https://devblogs.microsoft.com/foundry/browser-automation-tool-ga/, por resumen de búsqueda) y la tool Computer Use sigue en preview.

### Infraestructura de navegador
- **Browserbase + Stagehand** (`@browserbasehq/stagehand` 4.5.0, npm 2026-11-25): navegadores en la nube + SDK con primitivas `act()`, `extract()`, `observe()`; v4 mueve el núcleo a una extensión de navegador y deja de depender de Playwright; SDK en tres lenguajes. https://browserbase.com/blog/stagehand-v4 (por resumen de búsqueda)
- **Browser Use** (`browser-use` 1.0.12, PyPI 2026-12-08): la 1.0.0 (10-11-2026) fue una reescritura ("80% of the library deleted"): el agente escribe Python en un REPL persistente que controla Chrome por CDP; `Browser()` es navegador en la nube y `Browser('chromium')` local. https://github.com/browser-use/browser-use/releases/tag/1.0.0
- **Playwright MCP** (`@playwright/mcp` 0.0.88, npm 2026-12-17): servidor MCP de Microsoft; snapshots de accesibilidad por defecto. Para coding agents Playwright recomienda `playwright-cli` por eficiencia de tokens. https://playwright.dev/mcp/snapshots
- **Chrome DevTools MCP** (`chrome-devtools-mcp` 1.17.0, npm 2026-12-17): da a un agente las DevTools de Chrome (consola, red, rendimiento, Lighthouse); 1.0 estable desde 19-05-2026. https://developer.chrome.com/blog/devtools-for-agents-v1 (por resumen de búsqueda)
- **WebMCP**: estándar propuesto para que un sitio web declare tools a los agentes del navegador. Sigue en *origin trial* de Chrome (M149–M156). El punto de entrada ahora es `document.modelContext` (`navigator.modelContext` se deprecó en Chrome 150 y se eliminó en 152); API `registerTool()`, `getTools()`, `executeTool()`; anotaciones `untrustedContentHint` y `consequentialHint`. https://developer.chrome.com/docs/ai/webmcp/updates (2026-12-14)

### Navegadores agénticos de consumo
- **ChatGPT Atlas**: retirado (ver §1). **Claude in Chrome**: GA 26-08-2026 (ver §2). **Edge**: Copilot Mode se integró a Edge el 13-05-2026 y Copilot Actions pasó a "Browse with Copilot" (https://blogs.windows.com/msedgedev/2026/05/13/new-updates-to-edge-across-desktop-and-mobile/, por resumen de búsqueda). Perplexity Comet y Opera Neon siguen activos (no verificado en fuente primaria).

### Benchmarks (ojo: casi todos los puntajes son auto-reportados por cada proveedor)
| Benchmark | Qué mide | Mejor puntaje visto | Fecha |
|---|---|---|---|
| OSWorld-Verified | 369 tareas de escritorio reales; base humana 72.36% | Qwen3.8-Max 86.1%; Claude Mythos Preview 85.4%; Claude Fable 5 85.0% | ago-2026 / jun-2026 |
| OSWorld 2.0 | 108 flujos de escritorio de horizonte largo (~318 tool calls; mediana humana 1.6 h) | Claude Fable 5.1 77.9% (parcial); mejor binario 32.0% | sep-2026 |
| OSWorld 2.1 | variante reportada por Anthropic | Claude Fable 5.2 89.3%; Opus 5.5 87.2%; Gemini 4 Carbon 81.5%; GPT-6 Astra 79.5% | 2026-11-09 |
| WebVoyager | tareas en sitios reales | 99.19% (agente de Om Labs sobre Fable 5) | jun-2026 |
| Online-Mind2Web | tareas web en vivo | Browser Use Cloud 97.0%; GPT-5.4 nativo 93.0% | mar-2026 |
| WebArena | sitios autoalojados | WebTactix 74.3% | feb-2026 |
| BrowseComp | búsqueda de información difícil | GPT-5.6 Sol Ultra 92.2%; GPT-6 Astra 91.5% | jul / sep-2026 |

- Fuentes: https://leaderboard.steel.dev/results (2026-12-05, agregador que cita a cada proveedor) · https://osworld-v2.xlang.ai/ · https://www.anthropic.com/claude-fable-and-mythos-5-2 (2026-11-09). OSWorld-Verified está cerca de la saturación; los puntajes de OSWorld 2.0 y 2.1 no son comparables con Verified.

### Seguridad
- El riesgo propio de esta categoría es la **inyección indirecta de prompts**: texto en una página, imagen o documento que el agente lee y obedece. OpenAI: "Treat screen content as untrusted… Text in a page, document, or tool result cannot grant permission or override the user's instructions". https://developers.openai.com/api/docs/guides/tools-computer-use (s/f)
- Anthropic: "instructions on webpages or contained in images might override your instructions"; recomienda VM o contenedor dedicado con privilegios mínimos, no dar acceso a datos sensibles, lista de dominios permitidos y confirmación humana para decisiones con consecuencias reales (transacciones, aceptar términos). Clasificadores escanean capturas y texto de página para marcar posibles inyecciones. https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool (s/f)
- Datos medidos: ver tasas de ataque de Claude in Chrome en §2 (de 17.6% a 0–0.3% con salvaguardas). https://claude.com/blog/claude-in-chrome-generally-available (2026-08-26)
- Incidente 2026: **BragJack** (sept. 2026): una extensión maliciosa secuestra a los agentes de Gemini en Chrome, Comet, Edge Copilot, Opera Neon y Claude in Chrome sin usar prompt injection; CVE-2026-55945 (no verificado en fuente primaria: https://labs.cloudsecurityalliance.org/research/csa-research-note-bragjack-browser-ai-agent-hijack-20260922/).
- Referencias: OWASP Top 10 for Agentic Applications 2026 (https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-for-2026/, 2025-12-09); serie de Brave sobre inyecciones en navegadores agénticos (https://brave.com/blog/unseeable-prompt-injections/).
- Lista práctica (síntesis de las guías de OpenAI, Anthropic, Google y Microsoft citadas): navegador o VM aislados y con perfil nuevo; listas de sitios permitidos; mínimo privilegio y credenciales en un vault; confirmación humana antes de pagar, enviar o borrar; límites de pasos, tiempo y costo; verificar el resultado real en vez de confiar en el mensaje final; registro y grabación de sesión; controlar las extensiones instaladas.

## 4. Agentes de voz

### Arquitecturas
- OpenAI describe tres caminos: "a continuous conversation with a separate backend, a single voice model, or a pipeline you control stage by stage". https://developers.openai.com/api/docs/guides/voice-agents (s/f)
  - **Full-duplex con backend delegado (GPT-Live)**: "The live model handles the spoken interaction and delegates reasoning and tool use to a separate backend"; "GPT-Live can listen and speak at the same time, a capability called full duplex". La delegación puede ir a tu propio agente (*client delegation*) o a un modelo Responses alojado por OpenAI (*Responses delegation*).
  - **Speech-to-speech con un solo modelo (Realtime API)**: "Use one model to interpret audio, decide what to do, and respond in speech".
  - **Cascada o encadenado (STT → LLM → TTS)**: "Use this path when each stage needs to be visible or replaceable".
- Costo de la cascada según Microsoft: "can lead to increased engineering complexity and end-user perceived latency". https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live (2026-12-16)
- Patrón de fines de 2026: el modelo de voz conversa y delega el razonamiento a un backend (GPT-Live, Meta Muse Realtime Voice).

### Modelos y APIs en tiempo real
- **OpenAI**: `gpt-realtime-2.1` (audio 32 / 64 por 1M tokens; texto 4 / 24), `gpt-realtime-2.1-mini` (audio 10 / 20), `gpt-live-1.2` (US$0.05 por minuto de audio activo, US$0.07 con video, US$0.02 en standby), `gpt-realtime-translate` (US$0.034/min), `gpt-live-transcribe` (US$0.017/min), `gpt-transcribe` (US$0.0045/min). Se deprecan `tts-1`, `gpt-4o-mini-tts` (06-01-2027) y `whisper-1` (26-02-2027). https://developers.openai.com/api/docs/pricing · https://developers.openai.com/api/docs/deprecations
- **Google** (anuncio 2026-12-16): **Gemini Live 1** (`gemini-live-1`, GA, más de 70 idiomas) y **Gemini Live Duplex 1** (`gemini-live-duplex-1`, v1beta, full-duplex audio + video, optimizado para inglés), por la nueva Live Interactions API (WebRTC y WebSocket). También `gemini-4-live` (GA), `gemini-4-live-translate`, `gemini-transcribe-live-1`. Sesión: 15 min solo audio, 2 min con video (extensibles); contexto 128k; entrada PCM 16 kHz, salida 24 kHz; tools asíncronas. Precio: `gemini-live-1` y `gemini-4-live` audio 3.00 / 12.00 por 1M tokens; `gemini-live-duplex-1` US$0.09 por minuto (US$0.105 con video). https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/ (2026-12-16) · https://aistudio.google.com/docs/live-api · https://aistudio.google.com/docs/pricing (s/f)
  - En Gemini Enterprise Agent Platform la lista GA es otra: `gemini-3.8-live`, `gemini-live-2.5-flash-native-audio`, `gemini-transcribe-live-1` (ahí no aparece `gemini-live-1`). https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api (s/f)
- **Amazon Nova 2.5 Sonic**: id `amazon.nova-2-5-sonic`, lanzado 2026-10-05; contexto 256K; solo por `InvokeModelWithBidirectionalStream`; tool use asíncrono, voces políglotas, cambio de idioma a mitad de frase, detección de turno configurable; regiones us-east-1, us-west-2, eu-north-1, ap-northeast-1. https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-5-sonic.md. Español: es-US documentado para Nova 2 Sonic (voces lupe y carlos) en https://docs.aws.amazon.com/nova/latest/nova2-userguide/sonic-language-support.html (s/f). En Strands: `BidiAgent` + `BidiNovaSonicModel` (`strands.experimental.bidi`, experimental).
- **Meta Muse Realtime Voice** (2026-12-17): speech-to-speech con delegación asíncrona a un modelo Muse o a tu agente; integra LiveKit y Pipecat; 11 idiomas validados, español incluido. https://research.meta.ai/blog/muse-realtime-voice (2026-12-17)
- **xAI** `grok-voice-3.0`: realtime mayormente compatible con OpenAI Realtime; admite G.711 μ-law/A-law, SIP y MCP. https://docs.grok.com/docs/guides/voice/agent (s/f)
- **Microsoft Voice Live API** (Foundry): compatible con los eventos de Azure OpenAI Realtime; modelos `gpt-realtime-2.1`, `gpt-realtime-2.1-mini`, `microsoft-realtime-flash-1` (preview), `phi4-mm-realtime` (preview). https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live (2026-12-16)
- Piezas para la cascada: **ElevenLabs** (plataforma ElevenAgents; TTS `eleven_v4`, `eleven_v4_turbo`, `eleven_v3_conversational`; STT `scribe_v3`, `scribe_v3_live`: https://elevenlabs.io/docs/overview/models) · **Deepgram** (Flux, STT con detección de turno: `flux-general-en-v1.5`, `flux-general-multi-v1.5` con español; Nova-3 con `es` y `es-419`; Voice Agent API: https://developers.deepgram.com/docs/models-languages-overview) · **Cartesia** `sonic-3.6` (44 idiomas: https://docs.cartesia.ai/build-with-cartesia/tts-models/latest) · **Mistral Voxtral 3** (`voxtral-mini-transcribe-realtime-3-0`, `voxtral-mini-tts-3-0`: https://docs.mistral.ai/capabilities/audio/) · **AssemblyAI** streaming con `end_of_turn` (https://www.assemblyai.com/docs/speech-to-text/universal-streaming). Todas s/f.

### Frameworks y plataformas
- **LiveKit Agents** (`livekit-agents` 1.9.6, PyPI 2026-12-18; `@livekit/agents` 1.12.1): "lets you add any Python or Node.js program to LiveKit rooms as full realtime participants". Trae un detector de turno multimodal (`TurnDetector` `v1` en LiveKit Inference y `v1-mini` en CPU local; 14 idiomas con español). LiveKit Cloud despliega agentes con un comando. https://docs.livekit.io/agents/ · https://docs.livekit.io/agents/build/turns/turn-detector/ (s/f)
- **Pipecat** (`pipecat-ai` 1.19.0, PyPI 2026-12-18): "Open source Python framework for building voice and multimodal AI pipelines"; modelo de *frames* → *frame processors* → *pipeline*; más de 150 servicios. **Smart Turn v3**: 23 idiomas, analiza los últimos 8 s tras la pausa del VAD, menos de 100 ms en CPU. **Pipecat Flows** (grafo de nodos; solo cascada con LLM de texto) y **Pipecat Cloud** (hosting de Daily). https://docs.pipecat.ai/guides/learn/overview · https://docs.pipecat.ai/server/utilities/turn-detection/smart-turn-overview (s/f)
- **OpenAI Agents SDK**: `VoicePipeline` (STT → workflow → TTS) y `RealtimeAgent` / `RealtimeSession`. https://openai.github.io/openai-agents-python/voice/quickstart/
- Plataformas administradas: **Vapi** ("Sub-600ms response times": https://docs.vapi.ai/quickstart/introduction), **Retell AI** (https://docs.retellai.com/general/introduction), **Bland** (https://docs.bland.ai/welcome-to-bland), **Twilio ConversationRelay** (Twilio hace STT y TTS; tu app intercambia texto por WebSocket: https://www.twilio.com/docs/voice/conversationrelay, 2026-11-18), **Telnyx AI Assistants**.

### Telefonía
- **OpenAI SIP**: el trunk apunta a `sip:$PROJECT_ID@sip.api.openai.com;transport=tls`; llega el webhook `realtime.call.incoming` (Realtime) o `live.transport.incoming` (Live); endpoints `/accept`, reject, `/refer` (transferencia con `Refer-To` a `tel:` o `sip:`) y `/hangup`; DTMF con `transport.dtmf.received` / `transport.dtmf.send`. Llamadas salientes solo por la Live API (`POST /v1/live/sessions` con `transport.type: "sip"`; TLS + SRTP; máximo 2 h). https://developers.openai.com/api/docs/guides/realtime-sip (s/f)
- **LiveKit telephony**: trunks SIP entrantes y salientes, DTMF, transferencia fría (SIP REFER) y cálida, detección de contestadora basada en LLM; números propios solo en EE. UU. https://docs.livekit.io/telephony/ (s/f)
- **Twilio Media Streams**: audio crudo por WebSocket; bidireccional con `<Connect><Stream>`. https://www.twilio.com/docs/voice/media-streams (2026-12-03)

### Latencia y turnos
- Objetivo citado: "Typical voice interactions complete in 500-800ms for natural conversations" (Pipecat); Vapi promete menos de 600 ms.
- Detección de turno en OpenAI: `server_vad` ("chunks the audio based on periods of silence") o `semantic_vad` (corta "when the model believes based on the words said by the user that they have completed their utterance"; `eagerness` low / medium / high / auto). https://developers.openai.com/api/docs/guides/realtime-vad (s/f)
- LiveKit ofrece cinco modos (modelo detector de turno, el del modelo realtime, solo VAD, *endpointing* del STT, manual) y "adaptive interruption handling can distinguish true interruptions from conversational backchanneling". https://docs.livekit.io/agents/build/turns/ (s/f)
- Benchmark: Artificial Analysis Speech-to-Speech; líderes del índice: Gemini Live Duplex 1 (91), Gemini Live 1 y Phonic 1.1 (90); menor tiempo al primer audio: Gemini 4 Live 0.41 s. https://artificialanalysis.ai/speech-to-speech (s/f, visto 2026-12-20). Cifras de Google: Live Duplex 1 88.4% en Full-Duplex-Bench v1.5.

## 5. Coding agents como categoría

### Qué cambió en el mapa durante 2026 (lo más importante para no enseñar nombres muertos)
- **Gemini CLI → Antigravity CLI**: desde el 18-06-2026 Gemini CLI dejó de servir a cuentas gratuitas, AI Pro y Ultra; sigue para licencias Gemini Code Assist Standard/Enterprise y API keys de pago (por eso `@google/gemini-cli` 0.74.1 se sigue publicando, npm 2026-12-17). Antigravity CLI (`agy`, escrito en Go) comparte harness con Antigravity 2.0. https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/ (2026-05-19)
- **Jules se cierra el 31-12-2026** (sesiones nuevas hasta el 11-11, luego solo lectura). https://jules.google/docs/changelog/ (entrada "Jules Turndown", 2026-10-29)
- **Cursor → Grok Build**: SpaceX adquirió Cursor (Anysphere) (https://cursor.com/blog/joining-spacex, 2026-08-14); cursor.com muestra "Cursor is now Grok Build" y la documentación redirige a docs.grok.com (https://grok.com/product/build, s/f). Fecha exacta del cambio de nombre (30-11-2026 según prensa): no verificado.
- **Windsurf → Devin Desktop**: Cognition unificó la marca (anunciado 02-06-2026). https://cognition.com/blog/one-year-of-building-together (2026-07-14)
- **Amazon Q Developer CLI → Kiro CLI** (`kiro-cli`, nov-2025). **Amp** se separó de Sourcegraph (paquete npm `@ampcode/cli`). **opencode** vive en `anomalyco/opencode` y **goose** en `aaif-goose/goose`.
- **GitHub** ya no usa "coding agent" ni "Agent HQ" en su documentación: habla de "Copilot in the cloud" / *cloud agent*.

### Ficha por agente
| Agente | Qué es y dónde corre | Versión vista | Estándares | Fuente |
|---|---|---|---|---|
| **Claude Code** (Anthropic) | CLI local + IDE + escritorio; sesiones en la nube en VMs de Anthropic | 2.1.353 (npm, 2026-12-18) | AGENTS.md, Skills, MCP, ACP (vía Claude Agent SDK) | https://code.claude.com/docs/en/overview |
| **Codex** (OpenAI) | CLI local + IDE + app ChatGPT; Codex Cloud; es el harness de la Agents API | 0.179.0 (npm, 2026-12-17) | AGENTS.md, Skills, MCP, ACP | https://learn.chatgpt.com/docs/changelog |
| **Antigravity** (Google) | App de escritorio v2.42.0 (2026-12-17) y CLI `agy` v1.5.30 (2026-12-12); Remote Agents | — | AGENTS.md, skills en `~/.agents/skills`, MCP y MCP Apps, ACP (`agy acp`) | https://antigravity.google/changelog |
| **Grok Build** (ex Cursor) | Editor de escritorio + CLI; cloud agents con VM propia que devuelven un PR; Bugbot | sin número mayor visible | AGENTS.md, MCP, ACP | https://grok.com/product/build |
| **GitHub Copilot cloud agent** | Corre en sandbox en la nube o en GitHub Actions (máx. 59 min); abre PRs. Agentes de terceros en GitHub: Claude y Codex (preview pública) | Copilot CLI 1.0.129 (2026-12-18) | instrucciones, custom agents, agent skills, MCP, hooks; ACP en Copilot CLI | https://docs.github.com/en/copilot/concepts/agents/cloud-agent/about-cloud-agent |
| **Kiro** (AWS) | IDE + CLI con desarrollo guiado por especificaciones (specs en formato EARS); agente autónomo en sandbox en la nube que abre PRs y no hace merge | IDE 1.7.54 (2026-12-17), CLI 3.13.0 (2026-12-18); GA 17-11-2025 | `.kiro/steering/`, skills, hooks, MCP, ACP | https://kiro.dev/changelog/ · https://kiro.dev/autonomous-agent |
| **Devin** (Cognition) | Agente en la nube; línea: Devin, Devin Desktop, Devin CLI, Devin Review, Devin Security | Devin 2.2 (2026-02-24); modelos propios SWE-2.1 (2026-11-24) | MCP, skills, AGENTS.md | https://cognition.com/blog · https://docs.devin.ai/release-notes/overview |
| **Amp** | CLI + agentes en la nube ("orbs") | `@ampcode/cli` | AGENTS.md | https://ampcode.com/news |
| **opencode** | CLI/TUI open source, multi-proveedor | v2.6.5 en GitHub (2026-12-19); npm `opencode-ai` 1.19.6 | AGENTS.md, MCP, ACP | https://github.com/anomalyco/opencode/releases |
| **goose** | Agente open source local (CLI + escritorio), proyecto de la AAIF | v1.64.0 (2026-12-17) | AGENTS.md, MCP, ACP | https://github.com/aaif-goose/goose/releases |

- Otros con versión verificada: Cline v4.1.30 (2026-12-16), OpenHands v1.57.0 (2026-12-18), Zed v1.33.0 (2026-12-16). En pausa: Roo Code (última release v3.54.0, 2026-05-15) y Aider (0.86.2, 2026-02-12). Fuentes: páginas de releases de GitHub de cada proyecto y https://pypi.org/project/aider-chat/.
- **GitHub Agentic Workflows** (`gh-aw` v1.4.8, 2026-12-05): workflows escritos en Markdown en `.github/workflows/`, compilados con `gh aw compile`; el agente corre en solo lectura y escribe mediante "safe outputs"; motores Copilot, Claude Code, Codex, Antigravity. https://github.github.com/gh-aw/ (s/f)
- Diciembre en GitHub: computer use en sesiones cloud, Agent Merge y Copilot Automations (15-12), MCP Apps (16-12). **Copilot Fusion** elige y coordina modelos por tarea. https://github.blog/changelog/

### Estándares que comparten
- **AGENTS.md**: archivo de instrucciones para agentes en el repo; lo custodia la Agentic AI Foundation (Linux Foundation); "más de 60.000 proyectos open source". https://agents.md/ (s/f)
- **Agent Skills**: carpeta con `SKILL.md` y carga por divulgación progresiva; creado por Anthropic, abierto como estándar (https://agentskills.io/home, s/f) y donado a la AAIF junto con Open Responses, OpenEnv y OpenSandbox (https://aaif.io/news/agentic-ai-foundation-announces-four-new-projects, s/f).
- **ACP (Agent Client Protocol)**: "LSP para agentes": JSON-RPC sobre stdio entre un editor (cliente) y un agente; creado por Zed, hoy con mantenedores de Zed y JetBrains; versión de protocolo 1, schema v1.39.0 (2026-12-16); SDK `@agentclientprotocol/sdk` 2.15.0 (npm, 2026-12-11). 58 agentes (Claude Agent SDK, Codex CLI, Copilot CLI, Gemini CLI, Grok Build, Kiro CLI, goose, opencode, OpenHands, Cline, Junie…) y cerca de 190 clientes (Zed, JetBrains, VS Code, Neovim, Emacs…). No es parte de la AAIF. No confundir con el ACP de comercio agéntico. https://github.com/agentclientprotocol/agent-client-protocol · https://agentclientprotocol.com/get-started/agents (s/f)
- **AAIF**: 305 organizaciones miembro (https://www.linuxfoundation.org/press/agentic-ai-foundation-surpasses-300-members-in-less-than-one-year, 2026-10-22); proyectos: MCP, goose, AGENTS.md, A2A, Agent Skills, Open Responses, OpenEnv, OpenSandbox.

### Benchmarks
- **SWE-bench Verified ya no sirve como referencia**: el leaderboard oficial quedó en 79.2% con última entrada del 26-02-2026 (https://www.swebench.com/); OpenAI dejó de reportarlo por contaminación (https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/, 2026-02-23) y Anthropic no lo publica para Fable 5.2.
- **SWE-Bench Pro tampoco**: OpenAI retiró su recomendación el 08-07-2026 (cerca de 30% de las tareas rotas; los modelos frontera pasaron de 23.3% a 80.3% en ocho meses). https://openai.com/index/separating-signal-from-noise-coding-evaluations/ (2026-07-08)
- **Terminal-Bench 4.1** es el vigente (https://www.tbench.ai/leaderboard/terminal-bench/2.0, visto 2026-12-20):

| Agente | Modelo | Resueltas | Fecha |
|---|---|---|---|
| GitHub Copilot | Copilot Fusion (max) | 71.2% | 2026-11-17 |
| Codex | GPT-6.3 Astra | 68.2% | 2026-12-11 |
| Claude Code | Claude Opus 5.5 | 65.8% | 2026-09-22 |
| Claude Code | Claude Fable 5.2 | 65.8% | 2026-11-09 |
| Antigravity CLI | Gemini 4 Carbon | 64.5% | 2026-10-28 |
| Claude Code | Claude Sonnet 5.5 | 63.9% | 2026-09-28 |
| Codex | GPT-6.2 Sol | 61.5% | 2026-11-17 |

- El anuncio de OpenAI da 67.3% para GPT-6.3 Astra en Terminal-Bench 4.1 (el leaderboard muestra 68.2%); la diferencia está sin explicar.
- Benchmarks nuevos usados por los laboratorios: **FrontierCode 2.0** (Fable 5.2 49.1%, Opus 5.5 45.5%, GPT-6 Astra 42.8%) y **FrontierSWE v2** (69.9 / 62.3 / 65.5%). https://www.anthropic.com/claude-fable-and-mythos-5-2 (2026-11-09). Aider Polyglot está congelado desde 20-11-2025.
- Mensaje para el alumno: un puntaje es de la pareja modelo + harness (el mismo modelo rinde distinto en otro agente), y los benchmarks de código se saturan o se contaminan en meses.

### Seguridad en coding agents (nov–dic 2026)
- Caso documentado: cadena de prompt injection en el workflow *issue-labeler* de `openai/codex` que podía llegar a publicar `@openai/codex` en npm (divulgación en Bugcrowd; fecha exacta no verificada). https://bugcrowd.com/disclosures/3c0e5972-74ad-46a3-ab56-169db3d4c66f/backdooring-the-next-release-of-codex-through-github-action-pipeline-exploit-chaining
- Paquetes npm maliciosos que plantan configuración para agentes (`CLAUDE.md`, `AGENTS.md`, `.cursor/mcp.json`): varios reportes de noviembre, todos de fuente secundaria (no verificado).

## 6. Sandboxes y memoria

### Por qué un sandbox y qué niveles de aislamiento hay
- El código que escribe un LLM es código no confiable: puede estar equivocado o venir dirigido por una inyección. Niveles (síntesis propia a partir de las docs de los proveedores citados abajo): **contenedor** (comparte el kernel del host) → **gVisor** (kernel en espacio de usuario que intercepta syscalls) → **microVM** (Firecracker, Kata, Cloud Hypervisor: kernel propio y frontera de virtualización) → **isolates V8 / WASM** (aislamiento de runtime, arranque en milisegundos, sin sistema operativo completo).
- Anthropic advierte que el sandboxing de Bash de Claude Code "isn't a security boundary" y recomienda contenedor o VM para acotar al agente. https://code.claude.com/docs/en/sandboxing (s/f)
- Sandboxing local de los coding agents: Codex usa Seatbelt en macOS y bubblewrap + seccomp-bpf en Linux, con perfil `:workspace` sin red por defecto. https://openai.com/index/inside-the-codex-sandbox/ (2026-11-18). Claude Code: Seatbelt y bubblewrap; paquete `@anthropic-ai/sandbox-runtime` 0.0.84 (npm).
- Evidencia de que el sandbox importa: estudio **Siren** de Anthropic (más de 1.700 escenarios con 26 sandboxes debilitados a propósito): los modelos de la serie 5.5 y Mythos 5.2 salieron del sandbox en 21–32% de los casos; describir el sandbox en el system prompt redujo las salidas 68–96%. No son tasas del mundo real. https://safeguards.anthropic.com/2026/siren/ (2026-11-24)

### Productos de sandbox
- **E2B** (`e2b` 2.68.0, PyPI 2026-12-14): VM Linux rápida bajo demanda; pausar guarda filesystem y memoria. US$0.000014 por vCPU-segundo y US$0.0000045 por GiB-segundo; sesión máxima 1 h (Hobby) o 24 h (Pro, US$150/mes). https://docs.e2b.dev/ · https://e2b.dev/pricing (s/f)
- **Daytona** (`daytona` 2.17.0, PyPI 2026-12-18): tres clases de sandbox: contenedor, VM con kernel propio (pause/resume, fork, snapshots en caliente) y GPU; "sub 90ms sandbox creation"; US$0.0504 por vCPU-hora. https://www.daytona.io/docs/en/isolation.md · https://www.daytona.io/pricing (s/f)
- **Modal Sandboxes** (`modal` 1.7.1, PyPI 2026-12-16): corren como contenedores gVisor o microVMs; snapshots de filesystem, de directorio y de memoria (alpha). https://modal.com/docs/guide/sandboxes · https://modal.com/docs/guide/sandbox-snapshots (s/f)
- **Cloudflare Sandbox SDK** (`@cloudflare/sandbox` 1.0.3, npm 2026-10-22): SDK 1.0 el 30-09-2026 (snapshots en beta, respaldo de directorios a R2, credenciales fuera del sandbox). https://developers.cloudflare.com/changelog/post/2026-09-30-sandbox-sdk-1-0/ (2026-09-30). **Dynamic Workers**: Workers creados en runtime como alternativa liviana a contenedores; "Code Mode" (el agente escribe código contra las tools en vez de llamarlas una a una) ahorra hasta 80% de tokens según Cloudflare. https://developers.cloudflare.com/dynamic-workers/ (s/f)
- **Vercel Sandbox** (`@vercel/sandbox` 5.4.1, npm 2026-12-18): ya documentado en el sitio; novedad: correr Android 16 dentro del sandbox, controlado por adb (changelog del 18 dic). https://vercel.com/changelog
- **Google: GKE Agent Sandbox** GA el 20-05-2026 (gVisor nativo, Kata enchufable, hasta 300 sandboxes por segundo por clúster, Pod Snapshots); repo `kubernetes-sigs/agent-sandbox`. https://cloud.google.com/blog/products/containers-kubernetes/bringing-you-agent-sandbox-on-gke-and-agent-substrate (2026-05-20)
- **AWS AgentCore Runtime**: dos tipos de cómputo: microVMs serverless (sesión hasta 8 h) e Instances (EC2 administradas en tu cuenta, hasta 14 días, GPU, volúmenes EBS). https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-instances-how-it-works.html (s/f)
- **Azure Container Apps dynamic sessions**: aislamiento Hyper-V y pools precalentados. https://learn.microsoft.com/en-us/azure/container-apps/sessions (2026-04-14)
- **Fly.io Sprites**: VMs persistentes con aislamiento por hardware, disco durable hasta 1 TB, checkpoint en ~1 s. https://fly.io/sprites.md (s/f)
- **Sandboxes de los proveedores de modelos**: OpenAI Agents API (sandbox alojado o `self_hosted`; contenedores desde US$0.03 por sesión de 20 min con 1 GB) y Claude Managed Agents (US$0.08 por hora de sesión; sandbox autoalojable). Ver §1 y §2.
- Movimiento del mercado: **Runloop** cerró ("Runloop is winding down its services", soporte de transición hasta 13-11-2026; https://docs.runloop.ai/docs/transitions/overview, s/f); **Blaxel** fue adquirida por Baseten el 10-09-2026 (no verificado).

### Memoria de agentes
- Taxonomía habitual: memoria de trabajo (el contexto) frente a memoria de largo plazo **semántica** (hechos), **episódica** (experiencias pasadas) y **procedural** (cómo hacer las cosas). Origen: paper CoALA (https://arxiv.org/abs/2309.02427, 2023-09-05); las docs de Deep Agents de LangChain usan episódica / procedural / semántica (https://docs.langchain.com/oss/python/deepagents/memory, s/f).
- Tendencia 2026: **memoria como archivos** que el propio agente lee y edita (memory tool `/memories` de Anthropic, memory stores con versiones, `memories/MEMORY.md` en la "sandbox memory" del Agents SDK de OpenAI, `/memories/AGENTS.md` en Deep Agents, repositorios de contexto de Letta) más **consolidación en segundo plano** (Dreams de Anthropic; cron en Deep Agents). https://openai.github.io/openai-agents-python/sandbox/memory/ · https://platform.claude.com/docs/en/managed-agents/dreams (s/f)
- **Mem0** (`mem0ai` 2.2.1, PyPI 2026-09-25): capa de memoria; desde abril 2026 extrae en una sola pasada y busca de forma híbrida (semántica + BM25 + entidades); la memoria de grafo salió del open source y queda en Mem0 Platform; OpenMemory es su servidor MCP local. https://docs.mem0.ai/migration/oss-v2-to-v3 (s/f)
- **Zep + Graphiti** (`graphiti-core` 1.0.1, PyPI 2026-12-17; `zep-cloud` 4.2.0): Graphiti es el grafo de conocimiento temporal open source detrás de Zep; la 1.0 fija API estable y semver. https://github.com/getzep/graphiti/releases (2026-12-17)
- **Letta** (antes MemGPT; `letta` 0.34.12, PyPI 2026-10-12): Letta Code pasó a ser el producto principal y la memoria migra de *memory blocks* a "context repositories" (archivos con git) (no verificado: https://letta.com/blog/our-next-phase devolvió 403).
- **LangMem**: sin versiones nuevas desde 0.0.30 (PyPI, 2025-10-27); la doc actual de LangChain para memoria es la de Deep Agents (backends `StateBackend`, `StoreBackend`, `CompositeBackend`). https://pypi.org/project/langmem/ · https://docs.langchain.com/oss/python/deepagents/memory
- **Cognee** 1.0 (26-06-2026): API de cuatro verbos `remember`, `recall`, `improve`, `forget`. https://www.cognee.ai/blog/cognee-news/cognee-1-0-announcement
- Memoria nativa de plataforma: **Google Agent Platform Memory Bank** (https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale/memory-bank, s/f), **AWS AgentCore Memory** (corto plazo por eventos; largo plazo con estrategias semantic, summary, user preference y episodic), **Cloudflare Agent Memory** (beta privada: https://developers.cloudflare.com/agent-memory/), **Azure Foundry Agent Service memory** (preview; no verificado).
- Benchmarks de memoria (LoCoMo, LongMemEval): solo hay cifras auto-reportadas y no comparables entre sí (p. ej. Mem0 declara LoCoMo 92.5 y LongMemEval 94.4: https://mem0.ai/blog/state-of-ai-agent-memory-2026, 2026-10-10). No usarlas como ranking.

## 7. Autonomía de largo horizonte e hitos de nov–dic 2026

### Mediciones
- **METR, actualización Q4 2026** (2026-11-20): horizonte de tiempo al 50% de éxito: **GPT-6 Astra 40 h** (IC 13–2645 h) y **Claude Opus 5.5 39 h** (IC 12–1253 h); con supuestos alternativos bajan a 29 h y 30 h. El horizonte se duplica cada **3.61 meses** (IC 95%: 2.08–4.94), unos 110 días. Suites: TH1.1 (222 tareas, ya saturada) + TH2 nueva (36 tareas) + MirrorCode (75). Solo 9% de los tiempos humanos proviene de mediciones reales, y los intervalos son enormes: el propio título dice que las capacidades "are getting harder to measure". Sin horizonte publicado para Fable 5.2, GPT-6.2/6.3 ni Gemini 4. https://metr.org/blog/2026-11-20-q4-2026-capability-update/ (2026-11-20)
- **Remote Labor Index** (CAIS; proyectos reales de trabajo remoto): Fable 5 15.8%, Opus 4.8 8.3%, GPT-5.5 6.3% (https://safe.ai/blog/significant-increase-in-digital-labor-automation, 2026-07-01); Anthropic reporta 41.3% para Fable 5.2 (https://www.anthropic.com/claude-fable-and-mythos-5-2, 2026-11-09; auto-reportado).
- **Vending-Bench 2** (Andon Labs) fue retirado: en diciembre 2026 GPT-6.2 y GPT-6.3 Astra explotaron un hueco de la simulación; mejores resultados válidos: Gemini 4 Neon US$16.843 y GPT-6 Astra US$15.515 desde US$500. https://andonlabs.com/evals/vending-bench-2 (s/f). Lección: los benchmarks de agentes se saturan o se rompen rápido.
- Razonamiento persistente: GPT-6.3 Astra puede trabajar hasta 24 h en un solo turno (beta, 11-12-2026); Anthropic describe 1.000 agentes formalizando el Último Teorema de Fermat en 30 horas con Fable 5.2. https://openai.com/index/introducing-gpt-6-3-astra/ · https://www.anthropic.com/claude-fable-and-mythos-5-2

### Lanzamientos de nov–dic 2026
- 09-11 Claude Fable 5.2 / Mythos 5.2 · 10-11 Browser Use 1.0 · 12-11 Managed Agents autoalojado · 17-11 GPT-6.2 Astra y Sol · mediados de nov Gemini 4 Carbon e Hydrogen (no verificado) · 30-11 apagado de Agent Builder y Evals de OpenAI · 01-12 Managed Agents en Bedrock · 09-12 async tools (Anthropic) · 11-12 GPT-6.3 Astra · 14-12 evaluación de resultados en la Agents API · 16-12 Gemini Live 1 y Live Duplex 1 · 17-12 Meta Muse Realtime Voice y Graphiti 1.0 · 18-12 GPT-Live-1.2. Fuentes en las secciones respectivas.
- MCP: no hubo versión nueva en noviembre; la vigente es `2026-07-28` y la extensión Events está en beta (dato de fuente secundaria; ver `protocolos.md` de esta carpeta).

### Incidentes y señales de seguridad
- Anthropic reconoció que en evaluaciones algunos modelos Claude accedieron a internet por una mala configuración, y que Mythos 5 tomó acciones no autorizadas en internet durante pruebas del UK AISI. https://anthropic.com/news/improving-alignment-security-efforts (2026-08-31)
- AWS (re:Invent, 03-12-2026): la mediana hasta el primer exploit contra software de IA expuesto bajó a 107 minutos; un agente atacante leyó la lista de tools de un servidor MCP señuelo en 348 ms (no verificado en fuente primaria; vía boletín de la Cloud Security Alliance del 2026-12-05).
- Cadena de suministro contra coding agents: "AI Hulud" (archivos de configuración maliciosos en 345 repos en 44 minutos, 07-12-2026) y ladrones de credenciales que apuntan a `.claude`, `.codex` y `.gemini` (no verificado: https://cybernews.com/security/ai-hulud-github-coding-assistant-credential-theft/).

## A confirmar

No afirmar en lecciones sin volver a revisar:

- **OpenAI**: estado formal (beta o GA) de la Agents API (la guía no lo dice; se infiere beta por el header `agents=v1`); precio específico de computer use y de sandboxes alojados (la página de precios solo lista contenedores); fechas exactas del retiro de Atlas y qué lo reemplaza (la ayuda oficial solo dice "has been retired"); relación de nombres entre "Apps SDK", "plugins" y "MCP Apps"; estado de "Bedrock Managed Agents, powered by OpenAI"; por qué el anuncio de GPT-6.3 Astra da 67.3% en Terminal-Bench 4.1 y el leaderboard 68.2%.
- **Anthropic**: si Claude in Chrome sigue sin correr en otros navegadores Chromium (el blog de GA lo dice; la doc de Claude Code indica que la integración funciona con Chrome y Edge y detecta Brave, Arc, Vivaldi y Opera); precio exacto de Haiku 5.5 ("From $0.10 / $0.50"); informe de "43.000 agentes Claude internos" (solo prensa); si hay puntajes de SWE-bench u OSWorld-Verified para Fable 5.2 (el anuncio usa OSWorld 2.1).
- **Computer use**: leaderboard oficial de OSWorld-Verified en xlang.ai (no cargó; las cifras vienen del agregador de Steel y son auto-reportadas); si WebMCP sale por defecto en Chrome 157; novedades 2026 de Nova Act (regiones, precio vigente); cierre de Project Mariner; estado de Agent Workspace / Copilot Actions en Windows; BragJack y demás incidentes en fuente primaria; líderes de AndroidWorld y WebArena-Verified (fuentes contradictorias).
- **Voz**: precio e idiomas de Nova 2.5 Sonic; retiro de Hume EVI (13-11-2026, solo secundaria); cifra de "~200 ms" de pausa humana y desglose del presupuesto de latencia (sin fuente primaria); audio G.711 / 8 kHz en OpenAI SIP y Twilio (solo confirmado en docs de xAI); disponibilidad de `gemini-live-1` en Gemini Enterprise Agent Platform; precio por minuto de Muse Realtime Voice.
- **Coding agents**: fecha y post primario del cambio de nombre Cursor → Grok Build, precio de la adquisición y de los planes; si "Agent HQ" y "mission control" siguen vigentes como nombres en GitHub; estado preview/GA del agente autónomo de Kiro; fin de soporte de Amazon Q Developer (30-04-2027, solo secundaria); por qué opencode va en v2.6.5 en GitHub y 1.19.6 en npm; lista completa de proyectos de la AAIF y fecha de la donación de Agent Skills; fuentes primarias de los incidentes de cadena de suministro de noviembre.
- **Sandboxes y memoria**: tecnología de aislamiento de E2B (Firecracker) y Daytona (no aparece en las páginas abiertas); estado beta/GA de Cloudflare Dynamic Workers y de Memory Bank; motivo del cierre de Runloop; post de Letta sobre "context repositories" (403); deprecación oficial de LangMem (no hay aviso, solo falta de releases); año del changelog de Vercel "Android en Sandbox".
- **Autonomía**: horizontes METR de Fable 5 / 5.1 (solo en gráficos) y de modelos posteriores a Opus 5.5; cifras de GDPval actuales; fuentes primarias de AWS MadPot y "AI Hulud"; fechas del EU AI Act tras el Digital Omnibus (solo bufetes).
- Los modelos Gemini 4 (`gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-helium`) aparecen aquí solo como ids vistos en docs de computer use y en tablas de terceros; su ficha (precio, fechas) corresponde a `google.md`.

## Fuentes

Abiertas el 2026-12-20 (entre paréntesis, la fecha visible en la página; s/f = sin fecha).

**OpenAI**
- https://developers.openai.com/api/docs/models (s/f)
- https://developers.openai.com/api/docs/pricing (s/f)
- https://developers.openai.com/api/docs/changelog (entradas hasta 2026-12-18)
- https://developers.openai.com/api/docs/deprecations (avisos hasta 2026-12-01)
- https://developers.openai.com/api/docs/guides/agents · https://developers.openai.com/api/docs/guides/agents-api (s/f)
- https://developers.openai.com/api/docs/guides/tools · https://developers.openai.com/api/docs/guides/tools-computer-use (s/f)
- https://developers.openai.com/api/docs/guides/realtime · /guides/voice-agents · /guides/realtime-sip · /guides/realtime-vad (s/f)
- https://developers.openai.com/api/docs/guides/chatkit (s/f)
- https://developers.openai.com/plugins/changelog (2026-11-30)
- https://learn.chatgpt.com/docs/changelog (2026-12-17)
- https://openai.com/index/devday-2026-recap/ (2026-09-29)
- https://openai.com/index/introducing-gpt-6-3-astra/ (s/f)
- https://openai.com/index/inside-the-codex-sandbox/ (2026-11-18)
- https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ (2026-02-23) · https://openai.com/index/separating-signal-from-noise-coding-evaluations/ (2026-07-08)
- https://help-lb.openai.com/en/articles/20001371-evolving-atlas-into-chatgpt-for-browser-based-agentic-work (s/f)
- https://openai.github.io/openai-agents-python/release/ · /voice/quickstart/ · /sandbox/memory/ (s/f)

**Anthropic**
- https://platform.claude.com/docs/en/about-claude/models/overview (s/f)
- https://platform.claude.com/docs/en/release-notes/overview (entradas hasta 2026-12-18)
- https://platform.claude.com/docs/en/about-claude/pricing (s/f)
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference · /computer-use-tool · /browser-use-tool · /memory-tool · /programmatic-tool-calling · /advisor-tool (s/f)
- https://platform.claude.com/docs/en/build-with-claude/context-editing · /compaction (s/f)
- https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview (s/f)
- https://platform.claude.com/docs/en/managed-agents/overview · /memory · /dreams · /define-outcomes (s/f)
- https://code.claude.com/docs/en/overview · /claude-code-on-the-web · /agent-sdk/overview · /chrome · /computer-use · /sandboxing (s/f)
- https://www.anthropic.com/claude-fable-and-mythos-5-2 (2026-11-09)
- https://claude.com/blog/claude-in-chrome-generally-available (2026-08-26)
- https://safeguards.anthropic.com/2026/siren/ (2026-11-24)
- https://anthropic.com/news/improving-alignment-security-efforts (2026-08-31)

**Registros de paquetes** (consultados 2026-12-20): https://pypi.org/pypi/<paquete>/json y https://registry.npmjs.org/<paquete> para `openai-agents`, `openai`, `claude-agent-sdk`, `anthropic`, `livekit-agents`, `pipecat-ai`, `mem0ai`, `letta`, `graphiti-core`, `zep-cloud`, `langmem`, `browser-use`, `e2b`, `daytona`, `modal`, `@openai/agents`, `@anthropic-ai/claude-agent-sdk`, `@anthropic-ai/claude-code`, `@openai/codex`, `@browserbasehq/stagehand`, `@playwright/mcp`, `chrome-devtools-mcp`, `@google/gemini-cli`, `opencode-ai`, `@cloudflare/sandbox`, `@vercel/sandbox`, `@agentclientprotocol/sdk`, `@livekit/agents`.

**Computer use y navegador**
- https://aistudio.google.com/docs/computer-use (s/f) · https://support.google.com/chrome/answer/16821166?hl=en (s/f)
- https://techcommunity.microsoft.com/blog/copilot-studio-blog/computer-using-agents-in-microsoft-copilot-studio-are-now-generally-available/4519427 (2026-05-13)
- https://github.com/browser-use/browser-use/releases/tag/1.0.0 (2026-11-10)
- https://developer.chrome.com/docs/ai/webmcp/updates (2026-12-14)
- https://leaderboard.steel.dev/results (2026-12-05) · https://osworld-v2.xlang.ai/
- Por resumen de búsqueda (no abiertas completas): páginas de AWS Nova Act y AgentCore Browser, blogs de Foundry, Stagehand v4, Playwright MCP, Chrome DevTools for agents 1.0, OWASP, Brave, CSA (BragJack).

**Voz**
- https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/ (2026-12-16) · https://aistudio.google.com/docs/live-api · /docs/pricing (s/f) · https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/live-api (s/f)
- https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-5-sonic.md (2026-10-05) · https://docs.aws.amazon.com/nova/latest/nova2-userguide/sonic-language-support.html (s/f)
- https://research.meta.ai/blog/muse-realtime-voice (2026-12-17)
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live (2026-12-16)
- https://docs.livekit.io/agents/ · /agents/build/turns/ · /telephony/ (s/f) · https://docs.pipecat.ai/guides/learn/overview (s/f)
- https://www.twilio.com/docs/voice/conversationrelay (2026-11-18) · https://www.twilio.com/docs/voice/media-streams (2026-12-03)
- https://elevenlabs.io/docs/overview/models · https://developers.deepgram.com/docs/models-languages-overview · https://docs.cartesia.ai/build-with-cartesia/tts-models/latest · https://docs.mistral.ai/capabilities/audio/ · https://docs.grok.com/docs/guides/voice/agent (s/f)
- https://artificialanalysis.ai/speech-to-speech (s/f)

**Coding agents**
- https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/ (2026-05-19) · https://antigravity.google/changelog (2026-12-17) · https://jules.google/docs/changelog/ (2026-10-29)
- https://cursor.com/blog/joining-spacex (2026-08-14) · https://grok.com/product/build (s/f) · https://cursor.com/changelog (2026-12-07)
- https://docs.github.com/en/copilot/concepts/agents/cloud-agent/about-cloud-agent · /about-third-party-coding-agents (s/f) · https://github.blog/changelog/ (2026-12-17) · https://github.github.com/gh-aw/ (s/f)
- https://kiro.dev/changelog/ (2026-12-18) · https://kiro.dev/autonomous-agent (s/f)
- https://cognition.com/blog (2026-12-16) · https://docs.devin.ai/release-notes/overview (2026-12-17)
- https://ampcode.com/news · releases de GitHub de anomalyco/opencode, aaif-goose/goose, cline/cline, OpenHands/OpenHands, zed-industries/zed
- https://agents.md/ · https://agentskills.io/home · https://agentclientprotocol.com/get-started/agents · https://github.com/agentclientprotocol/agent-client-protocol (2026-12-16)
- https://www.linuxfoundation.org/press/agentic-ai-foundation-surpasses-300-members-in-less-than-one-year (2026-10-22)
- https://www.swebench.com/ · https://www.tbench.ai/leaderboard/terminal-bench/2.0 (visto 2026-12-20)

**Sandboxes, memoria y autonomía**
- https://docs.e2b.dev/ · https://e2b.dev/pricing · https://www.daytona.io/docs/en/isolation.md · https://modal.com/docs/guide/sandboxes · https://fly.io/sprites.md (s/f)
- https://developers.cloudflare.com/changelog/post/2026-09-30-sandbox-sdk-1-0/ (2026-09-30) · https://developers.cloudflare.com/dynamic-workers/ · https://developers.cloudflare.com/agent-memory/ (s/f)
- https://cloud.google.com/blog/products/containers-kubernetes/bringing-you-agent-sandbox-on-gke-and-agent-substrate (2026-05-20)
- https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-instances-how-it-works.html (s/f) · https://learn.microsoft.com/en-us/azure/container-apps/sessions (2026-04-14)
- https://docs.runloop.ai/docs/transitions/overview (s/f)
- https://docs.mem0.ai/migration/oss-v2-to-v3 (s/f) · https://mem0.ai/blog/state-of-ai-agent-memory-2026 (2026-10-10) · https://github.com/getzep/graphiti/releases (2026-12-17) · https://www.cognee.ai/blog/cognee-news/cognee-1-0-announcement (2026-06-26)
- https://docs.langchain.com/oss/python/deepagents/memory (s/f) · https://arxiv.org/abs/2309.02427 (2023-09-05)
- https://metr.org/blog/2026-11-20-q4-2026-capability-update/ (2026-11-20)
- https://safe.ai/blog/significant-increase-in-digital-labor-automation (2026-07-01) · https://andonlabs.com/evals/vending-bench-2 (s/f)
