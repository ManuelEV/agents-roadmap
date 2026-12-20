# Delta de frameworks y Vercel (31-10-2026 / 15-11-2026 → 20-12-2026)

> Complementa `docs/research/guia/01-frameworks.md` (verificado 31-10-2026) y `docs/research/vercel-2026-11.md` (verificado 15-11-2026). Solo lista lo que cambió.
>
> Método: historiales de PyPI, npm, Maven Central y proxy de Go; notas de release de GitHub; documentación, changelogs y blogs oficiales, todo abierto el 20-12-2026. Las versiones y fechas salen de los registros salvo indicación. "(no verificado)" = solo fuente secundaria o resumen de buscador.

## Lo más importante

1. **OpenAI Agents SDK v1 está en alpha** (alpha.1 el 20-11-2026, alpha.7 el 14-12-2026, solo en GitHub): cambia el namespace a `openai_agents`, embebe el loop de Codex y deja el loop actual en `openai_agents.classic`. PyPI sigue en 0.x (0.28.0). **Agent Builder se apagó el 30-11-2026.**
2. **Microsoft Agent Framework tuvo un incidente de cadena de suministro**: `agent-framework` 1.26.1 y 1.26.2 en PyPI (17-11-2026) eran maliciosas. Hoy va en 1.29.0.
3. **Strands deprecó `strands-agents-tools`**: `from strands_tools import ...` falla desde 0.9.0 (04-11-2026); las tools viven en `strands.vended_tools.*`. Hay SDK y harness en Rust (preview).
4. **Google ADK 2.17.1**: A2A es estable desde 2.14.0; ADK 2.0 llegó a Java y Kotlin; ADK Web perdió el Visual Agent Builder (2.15.0).
5. **Vercel**: AI SDK 7.1 (03-12-2026, no hay v8), `HarnessAgent` v2 durable, `WorkflowAgent.generate()`, eve 1.0 GA, `@vercel/sandbox` 5 sin opción `runtime`, Workflow SDK 5.13 con ejecución especulativa.
6. **LangGraph 1.3 / LangChain 1.7** exigen Python 3.11+; se deprecian `step_timeout` y el streaming de eventos v3.
7. **Claude Managed Agents** ya no es solo alojado por Anthropic: self-hosted (12-11-2026) y Amazon Bedrock en beta (01-12-2026).
8. **"Harness" pasó de adjetivo a categoría** con piezas open source y administradas; también maduraron ejecución durable (Temporal declaró GA sus integraciones con frameworks el 30-10-2026), memoria, browser/computer use y sandboxes (sección B).

## A. Frameworks y SDKs: delta desde el 31-10-2026

### A.1 Google ADK

**Versión hoy**

| Paquete | Versión hoy (fecha) | Fuente |
|---|---|---|
| Python `google-adk` | **2.17.1 (17-12-2026)**; línea 1.x: **1.40.0 (18-12-2026)** | https://pypi.org/project/google-adk/#history |
| TypeScript `@google/adk` | **2.7.0 (18-12-2026)** | https://www.npmjs.com/package/@google/adk?activeTab=versions |
| Go `google.golang.org/adk/v2` | **v2.11.0 (18-12-2026)** | https://proxy.golang.org/google.golang.org/adk/v2/@latest |
| Java `com.google.adk:google-adk` | **2.0.1 (18-12-2026)**; **2.0.0 el 14-12-2026** | https://repo1.maven.org/maven2/com/google/adk/google-adk/ |
| Kotlin `com.google.adk:google-adk-kotlin-core` | **2.2.0 (18-12-2026)**; **2.0.0 el 07-12-2026** | https://repo1.maven.org/maven2/com/google/adk/google-adk-kotlin-core/ |

`google-adk` exige Python >= 3.11 (metadato `requires_python` en PyPI).

**Qué cambió desde el 31-10-2026** (notas de release en https://github.com/google/adk-python/releases)

- **ADK 2.0 llegó a Java y Kotlin** (diciembre 2026). El banner de https://adk.dev/release-notes/ dice que ADK Java 2.0 y ADK Kotlin 2.0 están disponibles con graph workflows. En Java: `Workflow.builder().edges(...)`, nodos `FunctionNodes.of(...)`, `ToolNodes.asNode(tool)`, `ClassifierNode`, `JoinNode`, `ctx.routes(...)`, `LlmAgent.Builder.mode(AgentMode.SINGLE_TURN | TASK | CHAT)`, `NodeConfig`/`RetryConfig`, `FunctionNodes.requestInput(...)`, `App.builder().rootNode(...)`. Cambios de default en Java 2.0: `FileUriPolicy` (las URIs de archivo pasan a ser texto salvo allowlist) y `ContainerCodeExecutor` en sandbox estricto (https://github.com/google/adk-java/releases, v2.0.0 del 14-12-2026). Con esto las cinco variantes (Python, Go, TS, Java, Kotlin) tienen línea 2.x.
- **2.14.0 (07-11-2026): A2A pasa a estable** ("The A2A integration is now stable") y aparece el comando `adk generate_agent_card`. También pasan a estable los entornos de ejecución `BaseEnvironment`, `LocalEnvironment`, `EnvironmentToolset`, `DaytonaEnvironment`, `E2BEnvironment`, más 26 módulos (auth, environment, app, CLI, cache) y 16 toolsets (Bigtable, Computer Use, GCS, MCP agent server, Pub/Sub, Spanner…). Nuevos: `TeamsRunner` (Microsoft Teams), `OpenAIDecisionsClassifier`, `MultiRunConfig` (`adk eval --num_runs`, `--parallelism`), `ToolArgsMatcher`, `MongoDbMemoryService` con búsqueda vectorial.
  - Breaking 2.14.0: los argumentos `Enum` de una `FunctionTool` llegan como miembros del enum (no como strings); `VertexAiSessionService.create_session` solo acepta `display_name`, `ttl`, `expire_time`, `labels`; `RunSkillScriptTool` ya no acepta `command` en modo environment (recibe `args`, `short_options`, `positional_args`).
  - Comportamiento 2.14.0: `DatabaseSessionService` crea columnas PostgreSQL nuevas como `json` (no `jsonb`); la compactación por `token_threshold` dispara antes.
- **2.15.0 (19-11-2026): se elimina el Visual Agent Builder interactivo de ADK Web** (rutas `/dev/apps/{app_name}/builder*` y `google.adk.cli.built_in_agents` eliminadas). ADK Web queda para correr, probar, depurar y evaluar; los agentes creados con el builder siguen siendo Agent Config YAML válidos. La nota recomienda crear agentes con un coding agent (Antigravity con los skills de "Agents CLI") o `adk create`. Otros: `GoogleMapsToolset`, `BufferedSessionService` (experimental), `FsspecArtifactService` (`gs://`, `s3://`, `file://`, `memory://`), métricas `pass_at_k` / `pass_hat_k`, criterio `tool_parameter_match`; `BaseEnvironment` recibe `ctx: Context` (sandboxes por usuario o sesión). Breaking: `McpInstructionProvider` ya no rellena argumentos desde `session.state` (pasar `arguments=`). `DYNAMIC_INSTRUCTION_ROUTING` activo por defecto.
- **2.16.0 (03-12-2026)**: `GroundingPlugin` (experimental), `GridSearchAgentOptimizer` + `clone_agent_with_params`, `GeminiDecisionsClassifier` (Gemini Decisions API), `load_skill_from_markdown`, `EventarcToolset` estable, compatibilidad con `google-genai` 3.x. Breaking: `Workflow.retry_config` queda congelado tras construir (pasar `Workflow(..., retry_config=...)` o `node(workflow, retry_config=...)`), y el `retry_config` de un hijo reemplaza al del workflow. El task store A2A en memoria por defecto de `to_a2a` y `get_fast_api_app(a2a=True)` ahora descarta tareas terminadas tras 1 hora (tope 10.000) y las limita a su creador.
- **2.17.0 (17-12-2026)**: `to_mcp_server` exporta un `App` completo como servidor MCP; `McpToolset(include_output_schema=...)`; `ClassifierNode` con varias preguntas por llamada; `RunConfig.enable_live_context_updates` (activo por defecto); `FsspecArtifactService.get_signed_url`; `BaseEnvironment.release()`; `FileUriPolicy` para A2A. Deprecación: `@a2a_experimental` emite `DeprecationWarning` (usar `experimental(FeatureName.X)` de `google.adk.features`). `GeminiDecisionsClassifier` usa `gemini-decision-2` por defecto.
- **2.15.1 (25-11-2026)** nombra `RemoteA2aAgent` en sus notas (corrección de salida en streaming), lo que confirma el nombre de la clase consumidora de A2A.
- **Agent Platform (release notes, https://docs.cloud.google.com/gemini-enterprise-agent-platform/release-notes)**: Computer use tool GA (30-10-2026); página propia de Memory Bank en la consola (06-11-2026); Agent Gateway para cross-cloud en Limited Preview (11-11-2026) y para GKE en Preview (12-11-2026); tier "Deferred" para agentes programados GA con soporte ADK `google-adk` 2.10.0+ (16-11-2026); **breaking 07-12-2026: los permisos de Memory Bank y Sessions se quitaron de varios roles IAM amplios de Agent Platform** (hacen falta roles dedicados); semantic governance policies GA y facturadas (11-12-2026); evaluación de agentes en sandboxes Harbor con el harness `antigravity-cli` en Preview (15-12-2026).

### A.2 AWS Strands Agents

**Versión hoy**: Python `strands-agents` **1.70.0 (15-12-2026)** · TS `@strands-agents/sdk` **1.29.0 (15-12-2026)** · Rust `strands` / `strands-harness` **0.1.0 developer preview (30-11/01-12-2026)** · harness `strands-harness` (PyPI y `@strands-agents/harness` en npm) **0.8.0 (15-12-2026)** · `strands-agents-evals` **1.14.0 (16-12-2026)** · `strands-agents-tools` **0.9.0 (04-11-2026, deprecado)** · `bedrock-agentcore` **1.30.0 (01-12-2026)**. Fuentes: PyPI/npm y https://strandsagents.com/changelog/.

**Qué cambió desde el 31-10-2026**

- **`strands-agents-tools` (módulo `strands_tools`) quedó deprecado** en favor de las "vended tools" incluidas en el SDK. Blog del 04-11-2026 (https://strandsagents.com/blog/more-built-in-tools-python-typescript/): las versiones anteriores a 0.9.0 siguen funcionando pero sin actualizaciones desde el 04-11-2026; **en 0.9.0 los imports antiguos lanzan error**. PyPI lo confirma ("All tools in this package are deprecated and will raise an import error in v0.9.0"). Imports nuevos (https://strandsagents.com/docs/user-guide/sdk/tools/vended-tools/):
  ```python
  from strands import Agent
  from strands.vended_tools.edit import edit
  from strands.vended_tools.http_request import http_request
  from strands.vended_tools.notebook import notebook
  from strands.vended_tools.shell import shell

  agent = Agent(tools=[shell, edit, http_request, notebook])
  ```
  También `from strands.vended_tools.subagent import make_subagent`. El post lista como tools incluidas: archivos (leer, escribir, editar), shell, web fetch, subagent, graph y swarm.
- **SDK y harness en Rust** (post 30-11-2026, https://strandsagents.com/blog/strands-agents-rust-harness-sdk/): crates `strands` (el SDK) y `strands-harness`, v0.1.0 developer preview. En Rust: `create_harness` + `HarnessAgentOptions::builder()`.
- **Nomenclatura en la documentación**: el sitio llama al SDK "**Strands Harness SDK**" (entrada de navegación `/harness-sdk`) y "Strands Harness" al agente ya ensamblado (`strands-harness`: "a batteries-included agent in one call, built on the Strands Harness SDK"). Los paquetes siguen siendo `strands-agents` / `@strands-agents/sdk` y el import sigue siendo `from strands import Agent`. No se verificó la fecha en que cambió el nombre en la doc.
- **Productos nuevos del ecosistema** (blog https://strandsagents.com/blog/): **Strands Stash** 0.1 (01-12-2026, workspace con estado para resultados de tools, memoria y fuentes; CLI + daemon local; Apache-2.0); **Strands Box** (sandbox open source; Linux/Kubernetes/AgentCore Runtime desde el 05-11-2026; soporte nativo para Claude Code, Codex y Kiro CLI desde el 23-11-2026); **Strands Decider v2** (23-11-2026, modelos de decisión "system one"); **Strands Factory** (30-11-2026, fábrica de software con agentes autónomos); **optimización de harness en Strands Evals** (30-11-2026); **memoria MongoDB** (18-11-2026).
- Cambios menores del SDK (releases en https://github.com/strands-agents/sdk-python/releases): `BeforeModelCallEvent` interrumpible; `request_metadata` en Bedrock para atribución de costo; `startup_timeout` / `startupTimeout` al conectar MCP; `BidiAgent` acepta callbacks como hooks; A2A convierte bloques de imagen, video y documento a file parts.

### A.3 LangGraph / LangChain / LangSmith

**Versión hoy**: `langgraph` **1.3.5 (18-12-2026)**; 1.3.0 el 08-12-2026 · `langchain` (Python) **1.7.0 (15-12-2026)** · `langsmith` **0.18.0 (17-12-2026)** · `deepagents` 0.7.53 (14-12-2026) · JS: `@langchain/langgraph` **1.8.1 (14-12-2026)**, `langchain` **1.6.13 (18-12-2026)**, `@langchain/react` 2.1.1. Fuentes: PyPI/npm.

**Qué cambió desde el 31-10-2026** (https://docs.langchain.com/oss/python/releases/changelog y https://github.com/langchain-ai/langgraph/releases)

- **Python 3.11+ obligatorio**: `langchain` 1.5.0 (11-11-2026) y `langgraph` 1.3.0 (08-12-2026) dejan Python 3.10.
- **HITL**: `langgraph` 1.2.20 (05-11-2026) da a cada `interrupt()` dentro de una tarea su propio id y agrega un modo de "strict resume" que rechaza respuestas a interrupts obsoletos (SDK: `strict_resume` en `runs.create`, `stream` y `wait`). El patrón `interrupt()` + `Command(resume=...)` del sitio sigue vigente.
- **Deprecaciones en LangGraph**: 1.3.3 (12-12-2026) deprecia el "v3 event streaming"; 1.3.4 (16-12-2026) deprecia `step_timeout` en `invoke()` y `stream()`; SDK 0.4.17 deprecia `client.threads.stream()`; CLI 0.5.2 (15-12-2026) agrega aviso de deprecación para `langgraph up`.
- **Nuevo**: `TranscriptChannel` (1.3.2, 10-12-2026) y almacenamiento de transcript en la interfaz del checkpointer (`checkpoint` 4.4.0); ids deterministas (`uuid5`) para mensajes de entrada sin id cuando `configurable["run_id"]` es un UUID (1.3.0).
- **LangChain**: 1.5.0 agrega `langchain_core.decisions` (`BaseDecisionModel`), `ModelRouterMiddleware` y `AutoModeMiddleware` (beta, exigen `classifier=`), bloques `refusal`, opción `summarizer=` en `SummarizationMiddleware`. 1.6.0 (10-12-2026): `ToolSearchMiddleware` (beta), `ModelFallbackMiddleware(fallback_on=...)`, timeout de 5 minutos por request en `MCPAdapter`. 1.7.0 (15-12-2026): `PIIMiddleware(apply_to_output=True)`; se deprecia el parámetro `transformers` de `create_agent` y `AgentMiddleware.transformers` (se quita en 2.0.0). `create_agent` con middleware sigue siendo la API.
- **LangSmith Deployment / Agent Server** (https://docs.langchain.com/langsmith/changelog, entradas de nov-dic 2026): el servidor se nombra "Agent Server"; soporta A2UI v1.0 en el endpoint A2A; se deprecian tres endpoints de streaming de eventos de thread; **la eliminación de los endpoints v1 deprecados se movió al 15-02-2027**; aparecen "Managed Deep Agents" (con steering) y adaptadores pi / pi-durable en el runtime TypeScript; `changelog.langchain.com` ahora redirige (301) a `docs.langchain.com/langsmith/changelog`.

### A.4 OpenAI Agents SDK y plataforma

**Versión hoy**: Python `openai-agents` **0.28.0 (18-12-2026)** en PyPI · TS `@openai/agents` **0.24.0 (18-12-2026)** · prerelease **v1.0.0-alpha.7 (14-12-2026)**, solo en GitHub Releases.

**Qué cambió desde el 31-10-2026**

- **Agents SDK v1 en alpha, con el harness de Codex dentro de Python** (https://github.com/openai/openai-agents-python/releases; guía https://openai.github.io/openai-agents-python/beta/v1/quickstart/). alpha.1 salió el 20-11-2026 y alpha.7 el 14-12-2026. Hechos verificados en las notas:
  - No está en PyPI: se instala el wheel de la release de GitHub (versión `1.0.0a7`; CPython 3.10 a 3.14; Linux x86-64/ARM64, macOS Apple Silicon, Windows x64). Un `pip install openai-agents` sigue instalando v0.
  - Desde alpha.3 el namespace es **`openai_agents`** (v0 usa `agents`), y `from openai_agents import Agent` ejecuta el loop de Codex embebido en el wheel. El loop Python de v0 queda en **`openai_agents.classic`** y realtime en `openai_agents.realtime`.
  - API: `agent.run(prompt)` / `agent.stream(...)` reemplazan a `Runner` (deprecado en alpha.4) y `agent.start()` reemplaza a `RealtimeRunner`; `result.output_text`; `ResumableSession` + `RedisSessionStore`; `Agent(guardian=True)`; cliente A2A; adaptador experimental de Temporal.
  - **Breaking de alpha.6 (09-12-2026): sin límite de turnos por defecto (`max_turns=None`)**; el loop clásico mantiene 10. Pasar `max_turns=10`.
  - Ejemplo de la guía v1:
    ```python
    import asyncio
    import os

    from openai_agents import Agent

    agent = Agent(
        model=os.environ["OPENAI_MODEL"],
        instructions="Answer history questions clearly and concisely.",
    )
    question = "When did the Western Roman Empire fall?"
    result = asyncio.run(agent.run(question))
    print(result.output_text)
    ```
  - No hay fecha de GA publicada. Para el sitio: seguir enseñando v0 (`from agents import Agent, Runner`) y mencionar v1 como alpha.
- **Línea 0.x** (PyPI): 0.25.0 (18-11-2026) quita el proveedor de sandbox Runloop y expone utilidades para adaptadores de sesión de terceros; 0.27.0 (09-12-2026); **0.28.0 (18-12-2026) agrega un cliente A2A tipado opcional**, aprobación por agente para tools MCP locales y renovación opcional de sesiones Streamable HTTP expiradas. En JS 0.24.0: `mcpConfig.toolNeedsApproval`, cliente A2A 1.0 JSON-RPC opcional (agents-extensions), guardrails de entrada del destino en handoffs; 0.23.2 soporta Vercel Sandbox 5.
- **Agent Builder ya está apagado**: la página de deprecaciones (https://developers.openai.com/api/docs/deprecations) fija el apagado el **30-11-2026** (anuncio 03-06-2026; reemplazo: Agents SDK o ChatGPT Workspace Agents). Mismo día: Evals API y dashboard, Datasets, prompt optimizer y graders (reemplazo sugerido: Promptfoo), y `/v1/prompts` con los prompts reutilizables. El 15-12-2026 se apagó la API self-serve de fine-tuning (`/v1/fine_tuning` responde 410).
- **Guía de agentes** (https://developers.openai.com/api/docs/guides/agents): hoy presenta cuatro caminos: **Agents API** (OpenAI administra el agente; corre un harness Codex gestionado), **Agents SDK**, **Responses API** y **ChatKit**. Agent Builder ya no aparece.
- **Changelog de la API** (https://developers.openai.com/api/docs/changelog): modelos `gpt-6.2-astra` y `gpt-6.2-sol` (17-11-2026; tool calling solo vía Responses API), `gpt-6.3-astra` (11-12-2026), `gpt-live-1.1` (19-11-2026) y `gpt-live-1.2` (18-12-2026) en `v1/live/sessions`; Responses API (beta): ventanas de background de 2 y 8 horas (17-11-2026) y "persistent reasoning" de hasta 24 horas por turno con `gpt-6.3-astra` (11-12-2026); tool `video_read`; Agents API: `review: "auto_review"` y compactación en background por defecto (30-10-2026), chequeo de resultado con `agent.session.input.set_outcome` y `outcome.max_iterations` (14-12-2026). Retiro el 11-12-2026 de `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3`, `o3-pro`.

### A.5 Claude Agent SDK, Managed Agents y Claude API

**Versión hoy**: Python `claude-agent-sdk` **0.2.200 (18-12-2026)** · TS `@anthropic-ai/claude-agent-sdk` **0.3.353 (18-12-2026)** · `@anthropic-ai/claude-code` 2.1.353 (18-12-2026).

**Qué cambió desde el 31-10-2026**

- **Agent SDK**: sin cambios de API que rompan lo que enseña el sitio. `query`, `ClaudeAgentOptions`, `AgentDefinition`, hooks, sesiones, skills, plugins siguen igual (https://code.claude.com/docs/en/agent-sdk/overview). Opciones nuevas en el changelog de Python (https://github.com/anthropics/claude-agent-sdk-python/blob/main/CHANGELOG.md): `on_failure` en `HookMatcher` (0.2.177), `wait_for_background_agents` y `ask_when_auto_mode_cannot_check` (0.2.194). La overview ahora describe Managed Agents con dos modos de sandbox: nube administrada por Anthropic o **self-hosted sandbox** en infraestructura propia.
- **Managed Agents** (release notes https://platform.claude.com/docs/en/release-notes/overview): **Self-hosted Managed Agents** (12-11-2026; todo el servicio en tu infraestructura, acceso vía account team); **Managed Agents en Amazon Bedrock, beta** (01-12-2026; lo opera AWS, con IAM); **async tools** en Messages API y en Managed Agents (09-12-2026; `tool_result` con `status: "running"`, y `{"async_tools": {"type": "enabled"}}` al crear la sesión); permisos de custom tools `auto` / `always_ask` (09-12-2026); **workload authorization grants** en beta (08/09-12-2026; el agente llama servidores MCP con OAuth como sí mismo); proveedor Terraform en beta (03-12-2026); pausa de agentes self-hosted. Sigue en beta (header `managed-agents-2026-04-01`).
- **Claude API**: modelos **Claude Fable 5.2** (`claude-fable-5-2`) y Mythos 5.2 (09-11-2026, US$8/40 por MTok); **message threads** en beta (02-11-2026, header `message-threads-2026-08-12`; el servidor guarda la conversación); imágenes desde tools MCP en el MCP connector (18-12-2026, header `mcp-client-2026-11-21`); **Plugins API GA** (14-12-2026); **SDK de Rust en beta pública** (16-12-2026, `cargo add anthropic`). Con Fable 5.2, `computer_20251124` devuelve 400 fuera de Bedrock: hay que pasar al "computer use toolset".
- **Retiros de modelos**: Claude Sonnet 4.5 retirado el 30-11-2026 (migrar a Sonnet 5.5); Claude Opus 4.5 se retira el 22-01-2027; fast mode de Opus 4.8 eliminado el 30-11-2026.

### A.6 Microsoft Agent Framework

**Versión hoy**: Python `agent-framework` **1.29.0 (18-12-2026)** · .NET **1.29.0 (08-12-2026)** · Go `github.com/microsoft/agent-framework-go` en **public preview** (requiere Go 1.26+) · `agent-framework-durabletask` **1.0.0 (09-11-2026)**.

**Qué cambió desde el 31-10-2026**

- **Incidente de cadena de suministro (leer antes de recomendar `pip install agent-framework`)**: el 17-11-2026 se subieron sin autorización a PyPI las versiones **`agent-framework` 1.26.1 y 1.26.2** del meta-paquete Python, con código que roba credenciales (advisory PYSEC-2026-4388). PyPI las eliminó. No afectó a 1.26.0 ni anteriores, ni a los otros paquetes Python, ni a .NET, ni a Semantic Kernel. Quien las instaló debe tratar el entorno como comprometido, rotar todas las credenciales y reconstruir desde imagen limpia. El repositorio estuvo no disponible y volvió a ser público el 30-11-2026. Fuente: https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-repository-update/ (25-11-2026). El post pedía fijar `agent-framework==1.26.0` hasta nuevo aviso; después se publicaron 1.27.0 (08-12-2026), 1.28.0 y 1.29.0 (PyPI y https://github.com/microsoft/agent-framework/releases).
- **Durable Extension GA para .NET y Python** (post "Engineering Durable AI Agents for Production", 01-12-2026, en https://devblogs.microsoft.com/agent-framework/; paquete Python `agent-framework-durabletask` 1.0.0).
- **A2A para .NET en Release Candidate** (post del 08-12-2026; paquete `Microsoft.Agents.AI.A2A`).
- **.NET 1.29.0 (08-12-2026)**: agrega `net11.0` y **quita `net8.0` y `net9.0`**; `Microsoft.Agents.AI.Copilot` reemplaza la integración de GitHub Copilot por el Microsoft Copilot SDK; descubrimiento de skills por la extensión de skills de MCP; .NET 1.28.0 renombra `AzureAgentProvider` a `FoundryAgentProvider` (declarative Foundry).
- **Python**: 1.26.0 (13-11-2026) deprecia las APIs experimentales `MemoryContextProvider`, `MemoryFileStore`, `MemoryStore`, `MemoryIndexEntry`, `MemoryTopicRecord` (se quitan después del 31-12-2026); 1.25.0 alinea los spans de workflows con las convenciones GenAI de OpenTelemetry; 1.27.0 exige ids relativos en `FileCheckpointStorage` y renombra `confine_workdir` a `disable_workdir_reset_on_each_call` en `agent-framework-tools`.
- **Overview** (https://learn.microsoft.com/en-us/agent-framework/overview/, actualizada 28-10-2026): el ejemplo Python del sitio (`Agent` + `FoundryChatClient`) sigue vigente; "Harness Agent" figura como una de las cuatro áreas principales; skills `agent-framework-builder-python` para coding agents (post 04-11-2026).
- **Semantic Kernel y AutoGen**: Agent Framework sigue descrito como "the direct successor". `semantic-kernel` sigue publicando (1.48.0, 08-12-2026); `autogen-agentchat` no publica desde 0.7.5 (30-09-2025).

### A.7 CrewAI

**Versión hoy**: `crewai` **1.15.54 (19-12-2026)**. Sin 1.16 ni major nuevo.

**Qué cambió** (https://github.com/crewAIInc/crewAI/releases): modelo por defecto `gpt-6-luna` (1.15.38, 08-11-2026); **agentes conversacionales y "agent projects" salen de experimental** (1.15.52, 11-12-2026; sesiones conversacionales desde 1.15.36, con estado tipado y aprobación antes de tools listadas); agentes standalone se generan como JSON por defecto (1.15.40); **ChromaDB pasa a ser extra opcional y Knowledge usa Qdrant local por defecto** (1.15.42, 18-11-2026); artifacts versionados (1.15.44); tools de decisión `JevDecisionTool` / "Jev Choice" (1.15.46, 1.15.52); `Flow.install_persistence`, `crewai flow states`. `Agent` / `Task` / `Crew` / `Process` y Flows (`@start`, `@listen`) no cambiaron.

### A.8 LlamaIndex

**Versión hoy**: `llama-index-core` **0.14.26 (13-11-2026)**; `llama-index-workflows` 2.26.1 (21-10-2026). Una sola release desde octubre. El paquete npm `llamaindex` (TypeScript) no publica desde 0.12.1 (02-12-2025).

### A.9 Pydantic AI

**Versión hoy**: `pydantic-ai` **2.83.0 (19-12-2026)**; la línea v1 recibe parches de seguridad (1.107.12, 09-12-2026). Python >= 3.11.

**Qué cambió** (https://github.com/pydantic/pydantic-ai/releases y https://pydantic.dev/docs/ai/overview/):
- **Pydantic AI Harness** como paquete aparte: `pip install pydantic-ai "pydantic-ai-harness[coder]"`; capacidades `Coder` y `Advisor` desde `pydantic_ai_harness`. **Pax**: TUI de coding agent sobre el harness (`uv tool install pydantic-ai-pax`, comando `pax`, modo headless `pax -p "..."`).
- **Ejecución durable en diez motores**: "Temporal, DBOS, Prefect, Restate, AWS Lambda, Hatchet, Airflow, Absurd, pgtask, and Azure Durable Task" (capacidades tipo `TemporalDurability`).
- Nuevos desde noviembre: `ConversationStore` (2.65.0; backends SQLite, Postgres y MongoDB en 2.77.0), `ModelRouter` (2.71.0), `PeerNetwork` renombrado a `PeerConnection` (2.71.0), `RequestInput` fusionado en `HandleDeferredToolCalls` (2.69.0), `DeprecatedModelWarning` (2.73.0), `thinking_summary` (2.77.0), transporte WebSocket para OpenAI Responses (2.65.0), voz en tiempo real (`pydantic-ai[openai-realtime]`).
- **Varios avisos de seguridad** en noviembre y diciembre (por ejemplo CVE-2026-148141 en `PlaywrightBrowser` / `CDPBrowser`, corregido en 2.80.0 del 09-12-2026). Recomendar versiones >= 2.80.0.

### A.10 Mastra

**Versión hoy**: `@mastra/core` **1.91.0 (18-12-2026)**. Sigue en 1.x.

**Qué cambió** (https://mastra.ai/blog): **Mastra Workers en beta** (11-12-2026): workers de background tasks, de orquestación y de scheduler; `backgroundTasks: { enabled: true }` en `new Mastra({...})`, `agent.stream(..., { untilIdle: true })`, `createWorkflow` / `createStep` desde `@mastra/core/workflows/evented`, `mastra.schedules.create({ agentId, cron, ... })`, `durable: { executionEngine: "evented" }`. **Mastra Gateway** (19-11-2026, más de 500 modelos con una key). **Servidor MCP incorporado** (17-11-2026) y Mastra Platform MCP (09-12-2026). Mastra Knowledge en beta privada (07-12-2026).

### A.11 Cloudflare Agents SDK

**Versión hoy**: `agents` **0.37.1 (17-12-2026)**. Sigue en 0.x (0.33.0 el 03-11-2026).

**Qué cambió** (https://github.com/cloudflare/agents/blob/main/packages/agents/CHANGELOG.md y https://developers.cloudflare.com/agents/):
- **Harnesses**: la doc lista Pi, OpenCode y Think. 0.35.0 (04-12-2026): `ThinkHarness` (`agents/harness/think`, experimental) **reemplaza a `AiSdkHarness`, que se elimina**. `PiHarness` requiere Pi 1.9 desde 0.36.0 (paquetes `@earendil-works/pi-durable`, `pi-ai`, `pi-schema`, `chord`); "Pi Durable is experimental".
- 0.35.0 renombra estados en `agents/tasks` (experimental): `state` → `status`, `failed` → `error`, `cancelled` → `aborted`, `waiting` → `pending`. Una fila SQLite admite hasta 8 MB (antes 2 MB).
- 0.34.0 (20-11-2026): `onFetchError(request, error)` en `Agent`; cliente MCP lanza `MCPAuthorizationRequiredError` y agrega `reconnectMcpServer(id)`.
- 0.37.0 (15-12-2026): trazas OTLP del AI SDK con `otlpTracing()`, `wrapAISDK(ai, { tracing })`, propiedad `tracing` en `AIChatAgent` y `Think`.
- El ejemplo del sitio (`Agent`, `routeAgentRequest`, `setState`) sigue vigente; la doc describe `Agent` como "a preset Durable Object with the Lifecycle and a set of capabilities already installed".

### A.12 Otros (no están en la ficha; estado hoy)

| Proyecto | Versión hoy (fecha) | Nota |
|---|---|---|
| **Agno** | 3.3.5 (18-12-2026); 3.0.0 el 24-08-2026 | 3.2.0 (12-11-2026): A2A v1.0 con tareas almacenadas, agentes externos `ClaudeAgent` / `CodexAgent`. 3.3.0 (02-12-2026): roles con `Authorization(roles=...)`. 3.3.5: modelos de decisión con `decide()` / `adecide()`. https://github.com/agno-agi/agno/releases |
| **AG2** | 1.4.4 (18-12-2026); 1.0.0 el 27-07-2026 | 1.3.0 (04-11-2026) exige Python 3.11+. 1.4.0 (29-11-2026): `OpenAIConfig` pasa a ser Responses (`OpenAICompletionsConfig` para Chat Completions); `Agent(knowledge=...)` → `KnowledgePlugin`; `Agent(tasks=...)` / `TaskConfig` → `Agent.as_tool()`; `Agent.task()` → `Task(...)`. https://github.com/ag2ai/ag2/releases |
| **AutoGen** (Microsoft) | `autogen-agentchat` 0.7.5 (30-09-2025) | Sin releases en más de un año; sucesor: Agent Framework. |
| **Semantic Kernel** | 1.48.0 (08-12-2026) | Sigue recibiendo releases. |
| **smolagents** | 1.26.1 (16-12-2026) | Solo fixes; la anterior fue 1.26.0 (29-05-2026). |
| **DSPy** | 3.5.1 (18-12-2026) | 3.5.0 (10-11-2026): LiteLLM y `openai` pasan a opcionales, `XMLAdapter` es el adaptador por defecto, `dspy.RLM` / `dspy.Flex` / `dspy.GEPA` salen de experimental, `ReAct` se reemplaza por ReActV2. https://github.com/stanfordnlp/dspy/releases |
| **LiteLLM** | 1.114.2 (19-12-2026) | El piso `litellm>=1.84` de la ficha sigue siendo válido. |

"Decisions" aparece como patrón transversal en noviembre-diciembre: `GeminiDecisionsClassifier` y `OpenAIDecisionsClassifier` (ADK), `langchain_core.decisions`, `JevDecisionTool` (CrewAI), `decide()` (Agno), Strands Decider v2. Son modelos o APIs de clasificación/decisión baratos para ruteo y gates de tools. No se investigó cada API de proveedor.

## B. Categorías y SDKs nuevos de 2026 que faltan en `01-frameworks.md`

> Método: historiales de PyPI/npm (JSON de registro), READMEs publicados en los registros, docs oficiales y blogs de los proveedores, abiertos el 20-12-2026. Versión = `latest` del registro ese día. "(no verificado)" = solo fuente secundaria o resumen de buscador. "Estado n/d" = la página oficial no dice GA/beta.

### 1. Agentes tipo "harness" (agente completo listo para usar, se configura en vez de armarse)

La categoría ya no es solo un adjetivo: hoy hay harness **open source** (Deep Agents, Pi, OpenCode), **SDK que envuelven un CLI de coding** (Codex SDK, Antigravity SDK, Claude Agent SDK) y **harness administrados** (AgentCore harness, OpenAI Agents API, Managed Agents de Gemini API, Claude Managed Agents).

| Pieza | Qué es | Versión hoy (fecha) | Estado | API a enseñar | Fuente |
|---|---|---|---|---|---|
| **LangChain Deep Agents** (`deepagents`) | "The agent harness for complex, multi-step work": planificación, filesystem virtual, subagentes y memoria sobre LangChain/LangGraph. | PyPI `deepagents` 0.7.53 (14-12-2026); npm `deepagents` 1.17.3 (10-12-2026) | Estable por uso; Python sigue en 0.x | `create_deep_agent(model=..., tools=..., system_prompt=..., middleware=..., memory=..., permissions=..., interrupt_on=..., backend=...)`; backends `StateBackend`, `StoreBackend`, `FilesystemBackend`; middleware `FilesystemMiddleware`, `TodoListMiddleware`; tool `task` (subagentes, `mode: "isolated"`/`"fork"`); perfiles `HarnessProfile` / `register_harness_profile`. Desde 0.7 la planificación (todo list) es opt-in. | https://docs.langchain.com/oss/python/deepagents/overview · https://pypi.org/project/deepagents/ |
| **Codex SDK** (OpenAI) | Controla agentes Codex locales desde código (envuelve el runtime del CLI). | npm `@openai/codex-sdk` 0.179.0 (17-12-2026); PyPI **`openai-codex`** 0.179.0 (17-12-2026; primera versión 17-07-2026) | La doc llama "stable release" al SDK de Python | TS: `new Codex()`, `codex.startThread()`, `codex.resumeThread(id)`, `thread.run(prompt)` → `result.finalResponse`. Python: `Codex` / `AsyncCodex`, `codex.thread_start(model=..., sandbox=Sandbox.workspace_write)`, `thread_resume`, `thread_fork`, `thread.run()` → `result.final_response`; presets `Sandbox.read_only / workspace_write / full_access`. Node 18+, Python 3.10+. | https://learn.chatgpt.com/docs/codex-sdk (redirige desde developers.openai.com/codex/sdk) · https://pypi.org/project/openai-codex/ |
| **Pi** | "A minimal, extensible agent harness": CLI de coding + SDK TypeScript + modo RPC; sin subagentes ni plan mode a propósito; extensiones, skills y "Pi packages". Es uno de los harness que maneja `HarnessAgent` de Vercel y `PiHarness` de Cloudflare. | npm **`@earendil-works/pi-coding-agent`** 1.10.0 (11-12-2026). El paquete viejo `@mariozechner/pi-coding-agent` quedó en 0.73.1 (07-05-2026): el proyecto se mudó al scope `@earendil-works` (repo `earendil-works/pi`). | 1.x estable; requiere Node 22.19+ | CLI `pi`, `/login`; instalador `curl -fsSL https://pi.dev/install.sh \| sh`; SDK TS documentado en `docs/sdk.md` (nombres exactos de la API del SDK: a confirmar) | https://registry.npmjs.org/@earendil-works/pi-coding-agent (README) · https://pi.dev |
| **OpenCode** | Agente de coding open source con SDK cliente/servidor. | npm `opencode-ai` y `@opencode-ai/sdk` 1.19.6 (17-11-2026) | Estable 1.x | (API del SDK no revisada: a confirmar) | https://registry.npmjs.org/opencode-ai |
| **Google Antigravity SDK** | SDK Python para construir agentes sobre el runtime de Antigravity + Gemini (trae un binario compilado en el wheel). | PyPI `google-antigravity` 0.1.24 (19-11-2026; 0.1.0 el 19-05-2026, I/O 2026) | **Alpha/preview** (classifier "3 - Alpha"); TS y Go anunciados como futuros (no verificado) | `from google.antigravity import Agent, LocalAgentConfig`; `async with Agent(config) as agent: response = await agent.chat("...")`; `await response.text()`; `McpStdioServer`; políticas `allow` / `deny` / `ask_user` | https://pypi.org/project/google-antigravity/ · https://antigravity.google/blog/introducing-google-antigravity-sdk/ |
| **Gemini CLI** | CLI de coding de Google (base de un harness; `@google/gemini-cli-core`). | npm `@google/gemini-cli` 0.74.1 (17-12-2026) | 0.x | — | https://registry.npmjs.org/@google/gemini-cli |
| **Google Agents CLI** (`google-agents-cli`) | "The CLI and skills for building agents on Gemini platform": da a un coding agent (Claude Code, Codex, Antigravity CLI) skills y comandos para crear, evaluar y desplegar agentes **ADK**. Reemplaza a Agent Starter Pack (el paquete `agent-starter-pack` 1.0.0 del 15-11-2026 dice "is now Agents CLI"). | PyPI 1.18.1 (18-12-2026); primera versión 21-04-2026; 2.0 en alpha (`2.0.0a2`) | 1.x estable (la página no dice GA) | `agents-cli setup`, `agents-cli create <name> -y`, `agents-cli run "prompt"`, `agents-cli eval run`, `agents-cli deploy`, `agents-cli publish gemini`, `agents-cli scaffold enhance`. Skills `google-agents-cli-workflow`, `-adk-code`, `-scaffold`, `-eval`, `-deploy`, `-publish`, `-observability`. Python 3.11+. | https://pypi.org/project/google-agents-cli/ · https://google.github.io/agents-cli/ |
| **Pydantic AI Harness** | "The official capability SDK and harness for Pydantic AI" (paquete aparte). | PyPI `pydantic-ai-harness` 0.83.0 (19-12-2026) | 0.x | (API no revisada: a confirmar) | https://pypi.org/project/pydantic-ai-harness/ |
| **Cloudflare Think** | "Opinionated chat agent" sobre el Agents SDK: loop agéntico, reanudación de streams, tools de cliente, extensiones. | npm `@cloudflare/think` 0.26.0 (15-12-2026; creado 18-03-2026) | 0.x | `Think`, `ThinkWorkflow` (`step.prompt()`), `PiHarness`, `subAgent()`, `runFiber()` / `startFiber()` / `keepAlive()` | https://developers.cloudflare.com/agents/llms.txt |
| **Restate Harness** | Harness TypeScript sobre ejecución durable de Restate (ver §2). | npm `@restatedev/harness` 0.4.0 (02-12-2026; creado 01-12-2026) | Nuevo, 0.x | `agent({ model, instructions, maxSteps })`, `yield* assistant.run(input)` | https://docs.restate.dev/harness/index.md |
| **GitHub Copilot SDK** | Control programático del Copilot CLI por JSON-RPC. | npm `@github/copilot-sdk` 1.0.34 (14-11-2026; creado 08-01-2026) | 1.x | (no revisado) | https://registry.npmjs.org/@github/copilot-sdk |
| **OpenHands SDK** | SDK del agente open source OpenHands. | PyPI `openhands-sdk` 1.73.1 (18-12-2026) | 1.x | (no revisado) | https://pypi.org/project/openhands-sdk/ |

#### Harness administrados (el proveedor aloja loop + sandbox)

| Pieza | Qué es | Estado y fecha | API a enseñar | Fuente |
|---|---|---|---|---|
| **AgentCore harness** (AWS) | Loop de agente administrado: se declara modelo, tools, skills e instrucciones; cada sesión corre en un microVM aislado con filesystem y shell; modelos de Bedrock, OpenAI, Gemini o cualquier proveedor compatible con LiteLLM; "powered by Strands Agents"; exportable a código Strands. Sin cargo propio. | **GA** ("available in GA across all regions") — fecha de GA no visible en la página | Operación `InvokeHarness` (también estado de Step Functions); conexiones a tools vía AgentCore gateway / MCP | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html |
| **OpenAI Agents API** | "Managed Codex harness" con sesiones durables, conexiones MCP y sandboxes. Es el reemplazo natural de Agent Builder. | **Beta pública desde 10-09-2026**; computer use 29-09; automatizaciones programadas 23-10 (beta); outcome checks 14-12-2026 | (endpoints exactos no revisados: a confirmar) | https://developers.openai.com/api/docs/changelog |
| **Managed Agents en la Gemini API** | Una llamada a la Interactions API aprovisiona un agente con sandbox Linux remoto (harness Antigravity). | Preview (id `antigravity-preview-05-2026`); post del 28-07-2026 agrega Gemini 3.6 Flash por defecto, hooks, presupuestos (`max_total_tokens`), triggers programados. En Agent Platform: "Managed Agents API" en preview (15-12-2026, no verificado) | Interactions API; `agent_config` con `type: "antigravity"`; `previous_interaction_id`; hooks en `.agents/hooks.json` | https://blog.google/innovation-and-ai/technology/developers-tools/expanding-managed-agents-gemini-api-3-6-flash-hooks/ |
| **Claude Managed Agents** | (Ya está en la hoja; delta para la parte A.) Self-hosted Managed Agents (12-11-2026, acceso por solicitud); Managed Agents en Amazon Bedrock (beta, 01-12-2026); async tools (beta, 09-12-2026); proveedor Terraform (beta, 03-12-2026). | Beta | — | https://platform.claude.com/docs/en/release-notes/overview |
| **Temporal Agent Kit / "Agent Harness"** | Capa externa que corre cada agente como Workflow de Temporal envolviendo un SDK interno (Gemini, OpenAI Agents SDK, PydanticAI). | "Earlier than public preview"; post 20-08-2026, actualizado 15-12-2026 | `AgentWorkflowRunner`, `WorkflowStream`, `ToolApprovalPolicy.allow_inherently_safe()` (repo `temporal-community/temporal-agent-kit`) | https://temporal.io/blog/temporal-agent-harness-durable-agent-infrastructure |

### 2. Ejecución durable para agentes

Idea común: cada llamada al modelo y cada tool call se registra (checkpoint/journal); tras una caída el agente se reanuda sin repetir pasos ni pagar dos veces; las esperas (aprobación humana, sleep) no consumen cómputo.

| Pieza | Qué es / integración con agentes | Versión hoy (fecha) | Estado | API a enseñar | Fuente |
|---|---|---|---|---|---|
| **Temporal** | Workflows + Activities. **Integraciones con frameworks de agentes declaradas GA el 30-10-2026**: Google ADK (Python, Go, TS), OpenAI Agents SDK (Python —GA desde 23-03-2026— y TS), AWS Strands, LangGraph, LangSmith, AI SDK de Vercel, Gemini SDK (Python). Workflow Streams (streaming de tokens) en Public Preview. Pydantic AI **no** está en la lista GA (es integración mantenida por Pydantic). | PyPI `temporalio` 1.38.0 (09-12-2026), extras `openai-agents`, `google-adk`, `langgraph`, `langsmith`, `strands-agents`, `deepagents`, `google-genai`; `temporalio-openai-agents` 2.0.0 y `temporalio-google-adk` 1.0.0 (17-11-2026); npm `@temporalio/openai-agents` 2.0.0, `@temporalio/vercel-ai-sdk` 2.0.0 (17-11-2026; `@temporalio/ai-sdk` es alias de compatibilidad) | GA | `OpenAIAgentsPlugin`; `GoogleAdkPlugin` + `TemporalModel`; Strands `TemporalAgent`; LangGraph con etiquetas `execute_in` en nodos | https://temporal.io/blog/ai-framework-integrations (30-10-2026) · https://docs.temporal.io/develop/python/integrations/google-adk |
| **Restate** | Servidor de ejecución durable con journal; servicios, Virtual Objects (sesiones) y workflows. Integraciones documentadas: Vercel AI SDK, OpenAI Agents SDK, Google ADK, Pydantic AI, LangChain, LiteLLM; además su propio **Restate Harness**. | npm `@restatedev/restate-sdk` 1.19.1 (18-12-2026); PyPI `restate-sdk` 1.6.0 (09-12-2026); `@restatedev/harness` 0.4.0; `@restatedev/vercel-ai-middleware` 0.4.0 (22-07-2026) | SDK estable; Harness nuevo | `restate.service({ name, handlers })`, `ctx.run(...)`, `agent({...}).run()` | https://docs.restate.dev/llms.txt · https://docs.restate.dev/ai/index.md |
| **DBOS** | Workflows durables como librería sobre Postgres (sin orquestador aparte). Integraciones: OpenAI Agents SDK, Pydantic AI, LlamaIndex, Google ADK, Vercel AI SDK; "durable objects" para agentes con estado. | PyPI `dbos` 3.9.0 (18-12-2026); npm `@dbos-inc/dbos-sdk` 5.9.0 (18-12-2026); `@dbos-inc/vercel-ai` 0.5.4 (30-09-2026) | Estable | `@DBOS.workflow()`, `@DBOS.step()` (nombres de la doc general; los de cada integración: a confirmar) | https://docs.dbos.dev/llms.txt · https://docs.dbos.dev/integrations/openai-agents |
| **Inngest** | Funciones durables por pasos; inferencia descargada a su infraestructura. | npm `inngest` 4.28.1 (18-12-2026); PyPI `inngest` 0.5.21 (18-12-2026) | Estable. **AgentKit (`@inngest/agent-kit`) está detenido en 0.13.2 desde 13-11-2025**: no enseñarlo como pieza viva. | `step.ai.infer()`, `step.ai.wrap()` (solo TS), `step.invoke()`, `step.sendEvent()` | https://www.inngest.com/docs/features/inngest-functions/steps-workflows/step-ai-orchestration |
| **AWS Lambda durable functions** | Funciones Lambda con checkpoint/replay; ejecuciones de hasta **un año**; las esperas no cobran cómputo; la doc nombra "agentic AI" y human-in-the-loop. SDK para JS/TS, Python, Java, Go, Rust y C#. | npm `@aws/durable-execution-sdk-js` 3.3.0 (17-12-2026); PyPI `aws-durable-execution-sdk-python` 3.2.0 (17-12-2026); primeros paquetes 25-11-2025 | GA (fecha de lanzamiento: a confirmar) | `withDurableExecution(async (event, context: DurableContext) => ...)`, `context.step("name", fn)`, `context.wait({ seconds: 5 })` | https://docs.aws.amazon.com/lambda/latest/dg/durable-functions.html · https://registry.npmjs.org/@aws/durable-execution-sdk-js |
| **Cloudflare Workflows** | Pasos durables en Workers; el Agents SDK los usa para trabajo de fondo (`ThinkWorkflow`). | Producto de plataforma (doc modificada 30-11-2026) | "Available on Free and Paid plans" | `WorkflowEntrypoint`, `run(event, step)`, `step.do()`, `step.sleep()`, `step.sleepUntil()`, `step.waitForEvent()` | https://developers.cloudflare.com/workflows/ |
| **Vercel Workflow SDK** | Solo por nombre (lo cubre la hoja de Vercel): `"use workflow"` / `"use step"`, `WorkflowAgent`. | — | — | — | — |
| **LangGraph** | Ya en la hoja: checkpointers. Temporal lo integra con GA; `langgraph-checkpoint-postgres` 3.3.0 (10-12-2026). | — | — | — | — |

### 3. Memoria para agentes

#### Librerías y servicios de terceros

| Pieza | Qué es | Versión hoy (fecha) | Estado | API a enseñar | Fuente |
|---|---|---|---|---|---|
| **Mem0** | Capa de memoria de largo plazo; Platform (administrado) y Open Source. Nuevo algoritmo (abril 2026): extracción "ADD-only" en una sola llamada. Graph memory es de Platform. | PyPI `mem0ai` 2.2.1 (25-09-2026); npm `mem0ai` 3.3.1 (25-09-2026) — sin releases desde el 31-10 | Estable | Platform: `MemoryClient` (`from mem0 import MemoryClient`); OSS: `Memory`; operaciones `add`, `search`, `get_all`, `update`, `delete`. Los parámetros `output_format`, `api_version`, `async_mode`, `enable_graph` fueron eliminados en el major actual. | https://docs.mem0.ai/llms.txt · https://pypi.org/project/mem0ai/ |
| **Zep** + **Graphiti** | Zep: "context engineering platform" (nube). Graphiti: framework open source de "temporal context graphs" (los hechos cambian en el tiempo, con procedencia). | `zep-cloud` 4.2.0 (PyPI y npm, 24-11-2026; 4.0.0 el 14-10-2026); **`graphiti-core` 1.0.1 (17-12-2026; rc1 el 09-12-2026) — primer 1.x** | Zep v4 por defecto en docs; Graphiti 1.0 recién salido | Secciones de API v4: Thread, User, Context, Graph (nombres exactos de métodos: a confirmar). `zep-python` (Community Edition) sin releases desde 09-2024. | https://help.getzep.com/llms.txt · https://pypi.org/project/graphiti-core/ |
| **Letta** (ex MemGPT) | Giró a **Letta Code**: harness open source de agentes con estado, con "memory filesystem" versionado en git (MemFS), skills, schedules y subagentes; Letta Agent SDK lo envuelve. | npm `@letta-ai/letta-code` 0.34.110 (20-12-2026); PyPI `letta` 0.34.12 (12-10-2026, descrito como "Letta Code: stateful agents in your terminal"); `letta-client` 1.12.1 (02-06-2026) | Activo (releases diarios en npm) | `npm install -g @letta-ai/letta-code` (Node 22.19+); memory blocks | https://docs.letta.com/llms.txt · https://registry.npmjs.org/@letta-ai/letta-code |
| **LangMem** | Utilidades de memoria para LangGraph. | PyPI `langmem` 0.0.30 (27-10-2025) | **Estancado** (sin releases en 14 meses): no destacarlo | — | https://pypi.org/project/langmem/ |
| **Cognee** | "Open-source AI memory platform for agents": convierte documentos, código y conversaciones en un grafo de conocimiento self-hosted. | PyPI `cognee` 1.6.17 (18-12-2026) | 1.x estable | (API no revisada: a confirmar) | https://pypi.org/project/cognee/ |
| **Supermemory** | API de memoria (memoria de largo plazo, perfiles de usuario, búsqueda); es el proveedor que usa eve de Vercel. | npm `supermemory` 5.1.4 (18-12-2026); PyPI 5.0.1 (26-10-2026) | Estable (SaaS) | (no revisado) | https://registry.npmjs.org/supermemory |

#### Memoria de primera parte

| Pieza | Qué es | Estado | API a enseñar | Fuente |
|---|---|---|---|---|
| **Claude memory tool** | Tool del lado del cliente: Claude pide operaciones de archivo sobre `/memories` y tu app las ejecuta en tu propio almacenamiento. | **Stable** en Claude API, Bedrock, Google Cloud y Foundry; sin beta header. Los helpers de SDK siguen en namespace beta. | `{"type": "memory_20250818", "name": "memory"}`; comandos `view`, `create`, `str_replace`, `insert`, `delete`, `rename`; helpers `BetaLocalFilesystemMemoryTool`, `BetaAbstractMemoryTool` (Python), `betaMemoryTool` (TS) con `client.beta.messages.tool_runner(...)` | https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool |
| **Claude: message threads / Dreams** | Estado de conversación del lado del servidor (beta, 02-11-2026); "Dreams" en research preview. | Beta / preview | — | https://platform.claude.com/docs/en/release-notes/overview |
| **AgentCore Memory** (AWS) | Servicio administrado: memoria de corto plazo (eventos por sesión) y de largo plazo (extrae preferencias, hechos y resúmenes entre sesiones); compartible entre agentes. Integra con LangGraph, LangChain, Strands, LlamaIndex. | GA (servicio de AgentCore) | Nombres de clases del SDK: a confirmar | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html |
| **Agent Platform Memory Bank / Sessions** (Google) | Ya en la hoja. Delta: consola dedicada de Memory Bank (06-11-2026); **cambio rompedor 07-12-2026: roles amplios como `roles/aiplatform.user` ya no dan acceso a memorias ni sesiones** (sí `roles/aiplatform.admin`). | — | — | https://docs.cloud.google.com/gemini-enterprise-agent-platform/release-notes |
| **Cloudflare Agents `Sessions`** | Capacidad del Agents SDK: árboles de conversación con compactación y búsqueda. | 0.x | `Sessions` | https://developers.cloudflare.com/agents/llms.txt |
| **Strands Stash** | CLI/workspace open source: "memory, knowledge bases, and MCP tools as files for coding agents" (reduce tokens enviando solo lo necesario). | PyPI `strands-stash` 0.1.0 (01-12-2026) — nuevo en re:Invent 2026 | 0.x | CLI `stash` | https://pypi.org/project/strands-stash/ |

### 4. Browser y computer use

| Pieza | Qué es | Versión hoy (fecha) | Estado | API a enseñar | Fuente |
|---|---|---|---|---|---|
| **browser-use 1.0** | Reescritura: "the model, a REPL and CDP" — el agente escribe Python contra Chrome DevTools Protocol en un REPL persistente, construido sobre **Pydantic AI**. Rompe con 0.x (ver `MIGRATING.md`). | PyPI `browser-use` **1.0.0 el 10-11-2026**; hoy 1.0.12 (08-12-2026). Python 3.11+. El paquete npm `browser-use` es un port no oficial. | 1.x; el README pide fijar versión exacta (`==`) | `from browser_use import Agent`; `Agent('tarea').run_sync()`; `result.final_result()`; `Browser(live_view=True)`; modelo por defecto `bu-4.0` y navegador en Browser Use Cloud (requiere `BROWSER_USE_API_KEY`) | https://pypi.org/project/browser-use/ |
| **Stagehand v4** (Browserbase) | SDK de automatización de navegador con IA. | npm `@browserbasehq/stagehand` 4.5.0 y PyPI `stagehand` 4.5.0 (25-11-2026); rama 3.x aún con parches (3.7.5, 11-12-2026) | Estable | Primitivas `act`, `extract`, `observe` (en v4 la doc ya no lista `agent()` como primitiva; aparece solo en docs v3). v4 separa SDK, CLI `browse` para coding agents y MCP alojado. | https://docs.stagehand.dev/llms.txt |
| **Browserbase** | Navegadores en la nube para agentes. | npm `@browserbasehq/sdk` 2.31.0 / PyPI `browserbase` 1.30.0 (11-12-2026) | GA | — | https://registry.npmjs.org/@browserbasehq/sdk |
| **Playwright MCP** | Servidor MCP oficial de Playwright (tools de navegador para cualquier agente). | npm `@playwright/mcp` 0.0.88 (17-12-2026) | 0.0.x, muy usado | `npx @playwright/mcp@latest` | https://registry.npmjs.org/@playwright/mcp |
| **Claude computer use** | Tool de la API. | **Stable** en todas las plataformas. Tipo actual **`computer_toolset_20260801`** (17 tools, sin beta header). Desde el 09-11-2026 `computer_20251124` devuelve 400 salvo en Bedrock; modelos como Opus 5.5 solo aceptan el toolset nuevo. | `"tools": [{ "type": "computer_toolset_20260801" }]` | https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool |
| **OpenAI computer use** | Tool de la Responses API (y de la Agents API desde 29-09-2026). | Estado n/d en la guía | `{ type: "computer" }` (el viejo `computer-use-preview` tiene guía de migración) | https://developers.openai.com/api/docs/guides/tools-computer-use |
| **Gemini Computer Use** | Tool de la Gemini API para navegador, móvil y escritorio. | Estado n/d; soportado en `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-3.8-flash`, entre otros | Tool `computer_use` | https://aistudio.google.com/docs/computer-use (redirige desde ai.google.dev) |
| **AgentCore Browser** | Navegador administrado en la nube para agentes; compatible con Playwright y BrowserUse. | GA (servicio de AgentCore) | — | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html |
| **E2B Desktop** | Sandbox con escritorio Linux virtual para computer use. | npm `@e2b/desktop` 2.5.1 (14-12-2026) | Estable | — | https://registry.npmjs.org/@e2b/desktop |

### 5. Sandboxes para código generado por agentes

| Pieza | Qué es | Versión hoy (fecha) | Estado | API a enseñar | Fuente |
|---|---|---|---|---|---|
| **E2B** | Sandboxes en la nube para agentes; pausa/reanuda guardando filesystem y memoria. | `e2b` 2.68.0 (PyPI y npm, 14-12-2026); `e2b-code-interpreter` 2.11.15 (PyPI); `@e2b/code-interpreter` 2.9.1 (npm) | Estable | `Sandbox.create()`, `sandbox.commands.run()`, `run_code()` / `runCode()` | https://docs.e2b.dev/ |
| **Daytona** | Sandboxes aislados (arranque < 90 ms), snapshots con estado, volúmenes, computer use. | PyPI **`daytona`** 2.17.0 (18-12-2026; línea 2.x) ; npm `@daytonaio/sdk` 0.242.0 (17-12-2026) | Estable | (nombres exactos del SDK: a confirmar) | https://www.daytona.io/docs/llms.txt |
| **Modal Sandboxes** | Entornos aislados (gVisor o microVM) para código no confiable; SDK Python, JS y Go. | PyPI `modal` 1.7.1 (16-12-2026); npm `modal` 0.12.0 (01-12-2026) | Estado n/d | `modal.Sandbox.create(...)`, `sb.exec(...)`, `sb.terminate()`, `Sandbox.from_id`; JS `modal.sandboxes.create` | https://modal.com/docs/guide/sandboxes |
| **Cloudflare Sandbox SDK** | Sandboxes Linux (Containers/microVM lanzados por un Durable Object) y Dynamic Workers para JS/Python/Wasm. | npm `@cloudflare/sandbox` **1.0.3 (22-10-2026) — salto 0.12 → 1.0** | 1.x; "Available on Workers Paid plan" | La doc 1.x usa `container.start()`, `container.exec()`, `env.LOADER.load()`; la API 0.x (`getSandbox`) quedó en docs "0.x" | https://developers.cloudflare.com/sandbox/ |
| **Vercel Sandbox** | Solo por nombre (hoja de Vercel). | — | — | — | — |
| **AgentCore Code Interpreter** | Sandbox administrado para ejecutar código (Python, JS, TS). | GA (servicio de AgentCore) | — | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html |
| **Strands Box** | Sandbox open source que confina al agente y gobierna archivos, comandos, HTTP y llamadas MCP con políticas **Dogwood** (lenguaje de políticas compatible con Cedar). Soportado en AgentCore runtime: microVM por sesión, decisiones registradas en CloudWatch. | Anuncio 01-12-2026 (re:Invent). Paquete: a confirmar (no hay `strands-box` en PyPI) | Nuevo | Flujo con AgentCore CLI (crear proyecto en Box, probar local, desplegar) | https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-runtime-strands-box/ |
| **Microsoft Hyperlight** | Micro-VM/Wasm ligeros para ejecutar código de agentes; Agent Framework lo integra (`agent-framework-hyperlight`, límite de 30 s por defecto). | PyPI `hyperlight-sandbox` 0.10.0 (14-11-2026) | 0.x | `from hyperlight_sandbox import Sandbox`; `Sandbox(backend="wasm", module="python_guest.path")`; `sandbox.register_tool(...)`; `sandbox.run(code)` | https://pypi.org/project/hyperlight-sandbox/ |
| **Kubernetes Agent Sandbox** (`kubernetes-sigs/agent-sandbox`) | Controlador + cliente para sandboxes de agentes en Kubernetes; ADK lo usa en `GkeCodeExecutor(executor_type="sandbox")` con `SandboxWarmPool`. | PyPI `k8s-agent-sandbox` 1.0.15 (17-12-2026) | 1.x | Cliente como context manager; modos Gateway / Tunnel / In-Cluster | https://pypi.org/project/k8s-agent-sandbox/ |
| **ADK environments** | (Parte A) Desde ADK 2.14 `E2BEnvironment` y `DaytonaEnvironment` son estables: los frameworks ya traen adaptadores de sandbox de terceros. | — | — | — | — |

### 6. Otros lanzamientos notables del 2.º semestre de 2026

- **AWS re:Invent 2026 (30-11 a 04-12-2026)**: Strands Box en AgentCore runtime (01-12); Strands Stash; AgentCore suma (según la página de overview) **Harness (GA), Payments** (x402 y Machine Payments Protocol; Stripe, PayPal, Amazon Pay), **Registry** (catálogo de agentes, servidores MCP, tools y skills), **Optimization** (recomendaciones + A/B), **Policy** (Dogwood/Cedar sobre Gateway) y **Evaluations**. Del recap (no verificado, solo resumen de buscador): vista de flota en Agent Registry, visibilidad de costos en observability (preview), runtime de nueva generación con restauración desde snapshots y scale-to-zero, catálogo de conectores para el harness (preview), guardrails con estado (preview cerrada). Claude Managed Agents en Bedrock (beta, 01-12). https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html · https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/
- **Microsoft Ignite 2026 (17/18-11-2026)**: Foundry Agent Service — voice agents **GA**, tool A2A **GA**, hosted agents con controles de egress y resiliencia de larga duración (GA), memory snapshots (preview), agentes autónomos con Entra Agent ID, correo y presencia en Teams; Agent 365 como plano de control (Agent 365 Business Analytics en programa Frontier). El post no menciona Agent Framework. https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/ (18-11-2026)
- **OpenAI DevDay 2026 (29-09-2026)** y changelog posterior: Agents API (beta pública 10-09) con computer use; multi-agente en Responses API (beta); **Decisions API** (beta 06-10, **GA 22-10-2026**) para clasificación/ruteo rápido — ya la consumen ADK (`OpenAIDecisionsClassifier`) y su análogo de Google (`GeminiDecisionsClassifier`, modelo `gemini-decision-2`); "persistent reasoning" de hasta 24 h por turno (beta, 11-12-2026); outcome checks en Agents API (14-12-2026). "Dots" (agentes siempre activos en ChatGPT), en despliegue gradual. https://learn.chatgpt.com/docs/whats-new/devday-2026 · https://developers.openai.com/api/docs/changelog
- **Google**: Interactions API con tier Deferred GA (16-11-2026) y ejecución en background; Agent Gateway para GKE (preview, 12-11) y cross-cloud (limited preview, 11-11); políticas de gobierno semántico GA (11-12); evaluación de agentes en sandboxes Harbor (preview, 15-12). https://docs.cloud.google.com/gemini-enterprise-agent-platform/release-notes
- **Protocolos (contexto, versiones de SDK)**: PyPI `mcp` 2.4.0 (18-12-2026; línea 2.x desde 09-2026), `fastmcp` 4.2.10 (15-12-2026), npm `@modelcontextprotocol/sdk` 1.32.3 (17-12-2026); `a2a-sdk` 1.4.1 (PyPI, 08-12-2026), `@a2a-js/sdk` 1.3.0 (29-09-2026).
- **Otros frameworks vistos de paso**: `agentscope` 2.0.13 (08-12-2026); **OpenClaw** (gateway de IA multicanal; npm `openclaw` 2026.12.16, 19-12-2026; el paquete PyPI `openclaw` es de otro autor); `hermes-agent` 0.19.0 (20-07-2026, sin releases desde julio).

## C. Vercel: delta desde el 15-11-2026

Método: registro de npm/PyPI, `raw.githubusercontent.com` (CHANGELOG de `vercel/ai`, `vercel/workflow`, `vercel/sandbox`), `ai-sdk.dev/llms.txt` y páginas `.md`, `vercel.com/docs/*.md`, `vercel.com/changelog` (páginas `/changelog/page/N.md` y feed `/atom`), `vercel.com/blog` y `https://ai-gateway.vercel.sh/v1/models`, todo abierto el 2026-12-20. "(no verificado)" = no confirmado en fuente primaria.

### 1. Versiones hoy

| Pieza | Versión hoy (fecha) | En el fact sheet (15-11) |
|---|---|---|
| `ai` | **7.1.15** (2026-12-18). **7.1.0 el 2026-12-03**; última 7.0.x = 7.0.189 (2026-12-03). Rama v6: 6.0.351. **No hay 8.x en npm** (tags `beta`/`canary` siguen en prereleases de 7.0.0). `engines.node >=22`; peer `zod: ^3.25.76 \|\| ^4.1.8` | 7.0.173 |
| `@ai-sdk/react` | 4.0.211 (2026-12-18) | 4.0.177 |
| `@ai-sdk/gateway` | 4.0.176 (2026-12-18) | 4.0.146 |
| `@ai-sdk/openai` / `anthropic` / `google` | 4.0.141 / 4.0.125 / 4.0.146 | 4.0.118 / 4.0.105 / 4.0.121 |
| `@ai-sdk/mcp` | 2.0.119 (2026-12-17) | 2.0.99 |
| `@ai-sdk/otel` / `devtools` / `tui` / `rsc` | 1.0.206 / 1.0.109 / 1.0.206 / 3.0.206 | 1.0.173 / 1.0.76 / 1.0.174 / 3.0.173 |
| `@ai-sdk/workflow` (`WorkflowAgent`) | 2.0.137 (2026-12-18); peer `workflow: ^5.1.0` | 2.0.105 |
| `@ai-sdk/harness` (`HarnessAgent`) | **2.0.8** (2026-12-18). **2.0.0 el 2026-12-16** | 1.0.184 |
| Nuevos paquetes AI SDK | `@ai-sdk/code-mode` 2.0.15, `@ai-sdk/tool-bash` 2.0.15, `@ai-sdk/tool-web-fetch` 2.0.15, `@ai-sdk/harness-ai-sdk` 1.0.8, `@ai-sdk/policy-opa` 2.0.15 | — |
| `workflow` (Workflow SDK) | **5.13.1** (2026-12-18) | 5.5.0 |
| `@vercel/sandbox` | **5.4.1** (2026-12-18). **5.0.0 el 2026-11-25** | 4.0.0 |
| `eve` | **1.21.0** (2026-12-19). **1.0.0 el 2026-11-15**; anuncio GA 2026-11-17. Apache-2.0, `node >=24`, peer `ai ^7.1.4` | 1.0.0-rc.18 |
| `chat` (Chat SDK) | 4.49.0 (2026-12-14). MIT, peer `ai ^6.0.182 \|\| ^7.0.0` | 4.45.0 |
| `ai-elements` | 1.9.1 (2026-10-14), sin releases nuevos | 1.9.1 |
| `mcp-handler` | 2.6.0 (2026-12-16) | 2.4.0 |
| `@vercel/queue` | 0.12.1 (2026-12-17) | 0.11.0 |
| `botid` | 1.5.16 | 1.5.13 |
| `@vercel/board` (nuevo) | 0.87.1 | — |
| `zod` | 4.6.7 (sin cambios) | 4.6.7 |
| AI SDK para Python (`ai` en PyPI, repo `vercel-labs/ai-python`, docs `ai-python.dev`) | 0.12.0 (2026-12-14), Python >=3.12, **beta** | no estaba |

### 2. Qué cambió desde el 15-11-2026

#### AI SDK 7.1 (2026-12-03)
Fuentes: https://vercel.com/blog/ai-sdk-7-1 (2026-12-03) · https://raw.githubusercontent.com/vercel/ai/main/packages/ai/CHANGELOG.md (entrada `7.1.0`).

- **Es un minor, no hay AI SDK 8.** El blog fija la cadencia: minor mensual (lunes más cercano al día 1, salvo enero), **un major al año en junio**. Soporte: AI SDK 5 termina a fines de 2026; AI SDK 6 termina el 2027-06-01.
- **No se renombró ninguna API estable** de las que enseña el fact sheet (`ToolLoopAgent`, `isStepCount`, `instructions`, `onStepEnd`, `toolApproval`, `telemetry` siguen igual).
- Nuevo en el loop de agentes (`generateText` / `streamText` / `ToolLoopAgent`):
  - `toolCallConcurrency` (límite de tools en paralelo; `1` = secuencial).
  - `prepareStep` puede sobrescribir ajustes de la llamada por paso (`temperature`, `maxOutputTokens`, `reasoning`).
  - `onStepError` (se ejecuta en vez de `onStepEnd` cuando el paso falla).
  - `timeout: { firstChunkMs }`; `streamRetries` (opt-in en `streamText`); `experimental_streamTextLowMemory`.
  - **Steering**: `experimental_createSteering()` → opción `experimental_steering`; métodos `steer()` (inyecta en el siguiente límite de paso) y `queue()` (espera al fin de la tarea). Parte de stream `steering-message`.
  - **Tool search**: `toolSearch()` de `ai` + `deferLoading: true` en cada tool.
  - **Code mode**: paquete `@ai-sdk/code-mode` (`experimental_codeModeTool`, `DIRECT_TOOL_CALL`, opción `experimental_toolCallers`); el modelo escribe JS/TS que llama tools en un sandbox QuickJS.
  - Tools de primera parte: `createBashTool` (`@ai-sdk/tool-bash`, corre en el sandbox pasado como `experimental_sandbox`) y `createWebFetchTool` (`@ai-sdk/tool-web-fetch`).
- **Decisiones tipadas**: `experimental_decide` (preguntas `boolean`, `choice`, `score`, bounding box sobre un `state`; las booleanas traen `probability`). Según la doc de AI Gateway existe desde `ai` 7.0.128; el nombre anterior `experimental_evaluate` queda como alias deprecado (https://vercel.com/docs/ai-gateway/getting-started/decision, actualizado 2026-12-02).
- **Batch**: `experimental_startBatch`, `experimental_getBatchStatus`, `experimental_getBatchResults`, `experimental_cancelBatch`, `experimental_listBatches` (AI Gateway, Anthropic, Google, OpenAI, xAI).
- **Audio/realtime**: `experimental_streamSpeech`, `streamTranscription`, `streamSpeechTranslation`, `experimental_useRealtime` (`@ai-sdk/react`), `WebSocketChatTransport` (useChat sobre un WebSocket persistente).
- **Video asíncrono**: `experimental_startVideo`, `experimental_getVideoStatus`.
- 7.1.15 (2026-12-18): nuevo subpath `ai/ui` para utilidades y transports de UI del lado cliente; `getTextFromDataUrl` deprecado.

#### `WorkflowAgent` (`@ai-sdk/workflow`)
Fuente: https://ai-sdk.dev/docs/agents/workflow-agent (leída 2026-12-20) · blog AI SDK 7.1.

- **Nuevo `WorkflowAgent.generate()`**: ejecución durable sin streaming, mismo loop que `stream()`.
- Límites de pasos: **`stream()` sigue sin tope por defecto**; **`generate()` se detiene a los 20 pasos por defecto** (como `ToolLoopAgent`). `isLoopFinished()` quita ese default.
- Puente OpenTelemetry durable (`OpenTelemetry`, `OpenTelemetryIdGenerator`, `registerTelemetry`): una ejecución suspendida y reanudada aparece como una sola traza.
- No soporta `experimental_steering` ni `experimental_toolCallers` (tabla de diferencias de la misma página). Instalación sigue siendo `npm install @ai-sdk/workflow workflow@5`.

#### `HarnessAgent` v2 (`@ai-sdk/harness@2.0.0`, 2026-12-16)
Fuentes: https://vercel.com/changelog/harnessagent-v2-durable-execution (2026-12-16) · https://ai-sdk.dev/docs/ai-sdk-harnesses/overview · https://ai-sdk.dev/docs/ai-sdk-harnesses/migrating-from-v1-to-v2 · https://ai-sdk.dev/docs/ai-sdk-harnesses/harness-adapters · CHANGELOG de `packages/harness`.

- **Sigue experimental**: "Harness packages are **experimental**. Expect breaking changes between releases" (overview) y el README de npm dice "This package is experimental".
- Especificación nueva `HarnessV2` (reemplaza `HarnessV1`): **durabilidad nativa** al pasar un `world` (`@workflow/world-vercel`, `@workflow/world-local`, Postgres) y un `id` estable. Sin `world` corre en modo no durable (en memoria).
- Constructor verificado:
```ts
// https://ai-sdk.dev/docs/ai-sdk-harnesses/overview
import { HarnessAgent } from '@ai-sdk/harness/agent';
import { claudeCode } from '@ai-sdk/harness-claude-code';
import {
  createVercelNetworkSandboxSession,
  resumeVercelNetworkSandboxSession,
} from '@ai-sdk/sandbox-vercel';
import { createWorld } from '@workflow/world-local';

async function getSandboxSession({ sandboxId }: { sandboxId: string }) {
  try {
    return await resumeVercelNetworkSandboxSession({ sandboxId });
  } catch {
    return createVercelNetworkSandboxSession({ sandboxId });
  }
}

export const agent = new HarnessAgent({
  id: 'coding-assistant',
  harness: claudeCode,
  world: createWorld(),
  getSandboxSession,
});
```
- Cambios de v1 → v2 (guía de migración):
  - `getSandboxSession` es **obligatorio** en el constructor; `agent.createSession({ sandboxId })` (antes `createSession({ sandboxSession })`). Reanudar: guardar `{ sessionId, sandboxId, runId }`.
  - `@ai-sdk/workflow-harness` queda **deprecado** y no funciona con adaptadores `HarnessV2`; `session.detach()` → `agent.exportCheckpoint({ session, evict: true })` en modo no durable.
  - `permissionMode` deprecado → **`builtinToolApprovalPolicy`** (reglas por categoría, ruta y comando). Para tools del host: `toolApproval` en `HarnessAgent`.
  - Opciones de adaptador unificadas en el constructor: `auth`, `mcpServers`, `reasoning`.
  - `result.toUIMessageStream()` directamente sobre el resultado del stream.
  - Next.js: `withDurableHarnessAgent` de `@ai-sdk/harness/next`.
  - Métodos de sesión nuevos: `agent.prompt()`, `agent.steer()`, `agent.cancel()`.
  - Las sesiones v1 guardadas no se pueden reanudar con v2.
- Adaptadores **HarnessV2**: AI SDK (`@ai-sdk/harness-ai-sdk`, nuevo, sobre un `ToolLoopAgent`), Claude Code, Codex, fx, OpenCode, Pi. Aún en **HarnessV1**: Cline, Cursor, Deep Agents, GitHub Copilot, Grok Build (los cinco, salvo Deep Agents, llegaron con AI SDK 7.1). "Coming soon": Amp, Goose, Mastra.

#### `generateObject` / `streamObject`
- **Siguen exportados en `ai@7.1.15`** (aparecen en `dist/index.d.ts`) pero están **deprecados**: "`generateObject` and `streamObject` are deprecated. Use `generateText` and `streamText` with the `output` property instead" (doc de telemetría, vía `ai-sdk.dev/llms.txt`); la guía de migración a v6 dice que se deprecaron en el PR #10754 y "will be removed in a future version". Ya no tienen página de referencia propia (`/docs/reference/ai-sdk-core/generate-object` da 404).

#### AI Gateway
- **`caching: 'auto'` va en `providerOptions.gateway`** (tipo `GatewayProviderOptions` de `@ai-sdk/gateway`). Fuente: doc del proveedor en ai-sdk.dev y https://vercel.com/docs/ai-gateway/models-and-providers/automatic-caching.
```ts
providerOptions: { gateway: { caching: 'auto' } satisfies GatewayProviderOptions }
// usage.inputTokenDetails.cacheWriteTokens / cacheReadTokens
```
- **Catálogo** (`/v1/models`, 2026-12-20): **549 modelos** (antes 507); 324 `language` (antes 322), **30 `evaluation`** (antes 21), nuevo tipo `extraction` (1), 14 `realtime`.
- **Ids nuevos de modelos insignia**: `openai/gpt-6.2-astra` (8 / 40) y `openai/gpt-6.2-sol` (2 / 10), 2026-11-17; `openai/gpt-6.3-astra` (8 / 40), 2026-12-11; `google/gemini-4-neon` (3 / 15), 2026-11-18; `google/gemini-helium` (1.5 / 7.5), 2026-12-18; `google/gemini-decision-2` (evaluation), 2026-12-15. Anthropic sin ids nuevos (tope sigue `anthropic/claude-fable-5.2`).
- **Tabla de precios del fact sheet**: 11 de 12 filas iguales. **Cambia `google/gemini-4-argon`: la API da hoy 4.00 / 20.00** (el fact sheet anotó 2.00 / 10.00).
- **Los modelos `evaluation` son modelos de decisión** (Jev de TypeSafe AI, `google/gemini-decision-*`, `microsoft/decision-1.1`, `openai/gpt-6-luna-decisions`, Perplexity Decider, Liquid d1.x, etc.), usados con `experimental_decide`. Ejemplo oficial: `model: 'typesafe-ai/jev'`. Doc: https://vercel.com/docs/ai-gateway/getting-started/decision.
- **Private Inference** (2026-11-16): endpoints propios (fine-tunes, self-hosted) con id `private/<slug>`. https://vercel.com/changelog/ai-gateway-now-supports-private-inference
- **Audited ZDR**: anunciado 2026-11-23 (https://vercel.com/blog/introducing-audited-zdr-on-ai-gateway) y **activo desde 2026-12-17** (https://vercel.com/changelog/audited-zdr-is-now-live-on-ai-gateway); modos Standard y Strict, se activa en AI Gateway Settings → Restrictions; primeros proveedores auditados: Baseten y Modal. Mismo cargo de $0.10 por 1,000 requests que ZDR (página de precios). La API de modelos expone `audited_zdr` y `strict_audited_zdr`.
- **BYOK** (2026-12-01): se puede hacer fallback con las propias keys y apagar "Fallback to Vercel Keys"; cargo de **$0.20 por 1,000 requests exitosas** servidas con keys propias o modelos privados cuando ese fallback está apagado. https://vercel.com/changelog/byok-teams-on-ai-gateway-can-now-use-their-own-keys-for-fallback
- Otros (solo título de changelog visto): modelos de extracción (2026-11-23), elegir proveedores por país de sede (2026-11-23), auditorías canary de ZDR (2026-11-23), administrar AI Gateway desde Vercel MCP (2026-11-24), Vercel MCP puede ejecutar modelos de AI Gateway (2026-12-02), Parallel web search gratis en AI Gateway y eve hasta el 31-01-2027 (2026-11-18).
- **Token Pass**: ya no es "acceso anticipado"; la doc dice "available on Pro and Hobby plans". Desde 2026-12-18: Token Pass **$5/mes** (hasta $100 de uso, tope de 20% por ventana de 5 horas) y Token Pass Plus **$20/mes** (hasta $200). Es para modelos open-weight destacados. https://vercel.com/changelog/token-pass-now-starts-at-5-for-up-to-100-in-tokens

#### Workflow SDK 5.5 → 5.13
Fuente: CHANGELOG de `vercel/workflow` + changelog de Vercel.
- **5.6.0** (2026-11-17): el Local World guarda todo en una base SQLite (`<dataDir>/world.db`) en vez de un JSON por entidad.
- **5.7.0**: borrar datos de un run bajo demanda: `run.delete()` y `deleteRuns()` (`workflow/api`). Changelog 2026-11-24.
- **5.8.0** (changelog 2026-11-25, "Workflow is 10x faster, again"): nuevo motor con **ejecución especulativa** (spec 9) por defecto en los Worlds Vercel, Local y Postgres; `WORKFLOW_SPEC_VERSION=8` vuelve al anterior. Como puede re-ejecutar steps, deben ser idempotentes (o `maxRetries = 0`). Overhead entre steps p75: 85 ms → 7 ms. También exporta `experimental_rateLimit()` y `RateLimitMaxWaitError` (changelog "durable rate limits", 2026-12-08).
- **5.9.0**: `start(workflow, args, { hook })` (antes `experimental_hook`) y `minRetention` (antes `experimental_minRetention`) pasan a estables; los nombres viejos siguen como alias deprecados. Nueva opción `runtime` (`'node'` | `'quickjs'`) en `start()`.
- **5.11.0** (changelog 2026-12-15): `experimental_lock(key, { concurrency, lease })` para control de concurrencia, con `slot.fencingToken` y `await using`.
- **Runs sin límite de eventos** (changelog 2026-12-17): con el runtime QuickJS (`WORKFLOW_VM=quickjs`, o `start(..., { runtime: 'quickjs' })` desde 5.9.0) el run hace snapshots y ya no aplica el tope de 25,000 eventos. En el runtime por defecto (`node:vm`) el run falla con `MAX_EVENTS_EXCEEDED` a los 25,000 eventos.
- API base (`'use workflow'`, `'use step'`, `sleep`, `defineHook`, `createHook`, `createWebhook`, `start`) sin cambios.

#### Vercel Sandbox 4.0 → 5.4
Fuente: CHANGELOG de `vercel/sandbox` + changelog de Vercel.
- **5.0.0 (2026-11-25), breaking**: se **elimina la opción `runtime`** del SDK y `--runtime` del CLI; los sandboxes se crean siempre desde una **imagen** (`image`). Equivalencias: `node24` → `vercel/sandbox/node:al-24` (Amazon Linux) o `vercel/sandbox/node:24` (Ubuntu); por defecto `vercel/sandbox/universal`. `defineSandboxProxy(handler, { allow, onInvalidRequest })` ahora solo acepta sandboxes del mismo proyecto salvo que se pase `allow`.
- 5.1.0: `architecture` (`amd64` | `arm64`) — Arm anunciado 2026-12-04; `persistent: "processes"` (beta).
- 5.2.0: snapshots con nombre de Drives (`drive.snapshot({ name })`, `snapshot.fork()`).
- 5.3.0: **`credentials: { aiGateway: true }`** en `Sandbox.create` (el código del sandbox llama a AI Gateway sin API key dentro) — changelog 2026-12-08.
- 5.4.0: `credentials: { github: [...] }` experimental; opción `baseUrl`.
- Además: Sandbox Python SDK 1.0 (`vercel-sandbox`, 2026-11-16); webhooks de ciclo de vida de sesión (2026-11-30); escritorio en streaming con `screen-relay` de Vercel Labs para agentes que controlan un escritorio (2026-12-07); Android en Sandbox (2026-12-18); todos los runtimes usan Vercel Managed Images con 64 GB de disco (2026-11-24).

#### eve 1.0 GA
Fuente: https://vercel.com/blog/eve-is-now-generally-available (2026-11-17) · npm.
- `eve@1.0.0` publicado 2026-11-15; anuncio de **disponibilidad general el 2026-11-17**. Licencia Apache-2.0, Node 24+.
- Comandos: `npx eve@latest init my-agent`, `eve dev`, `eve build`, `eve deploy`, `eve add channel/web`, `eve add extension/code`.
- APIs: `defineAgent` (`eve`), `defineTool` y `defineWorkflowTool` (`eve/tools`), `fileMemory`, `ctx.agent("nombre").send(...)`.
- Incluye: canales nativos (Slack, Teams, Discord, Telegram, GitHub, Linear, Twilio, Web Chat, iMessage), sesiones multijugador con aprobaciones por persona, multi-tenant, extensiones, trazas OpenTelemetry, memoria (`fileMemory`; proveedores como Supermemory, Upstash AgentKit, Hindsight).
- **Agent Runs** (trazas de agentes en el dashboard): beta en Hobby, Pro y Enterprise (https://vercel.com/docs/agent-runs).

#### Productos nuevos del período
- **Vercel Board** (2026-11-18, **experimental**, gratis mientras lo sea, todos los planes): primitiva de mensajería y tareas para coordinar agentes y personas entre harnesses (Claude Code, Codex, Pi, OpenCode, eve, fx, Mastra, LangChain). CLI `vercel board`, SDK `@vercel/board`, sync con Slack y GitHub. https://vercel.com/blog/introducing-vercel-board · https://vercel.com/docs/board. Soporta MCP Events (2026-12-09) y backend propio (2026-11-30).
- **WebMCP** (blog 2026-12-15): `mcp-handler` trae un puente experimental (`experimental_webMcp.tools`) y `@ai-sdk/mcp` un `Experimental_WebMCPTransport`. WebMCP es un borrador de Community Group; origin trial en Chrome 149–162. https://vercel.com/blog/making-the-web-agent-native-with-webmcp
- **Agent Plugins 1.1** (2026-12-16): formato compartido de plugins para agentes (skills, config de servidores MCP y, desde 1.1, hooks portables en `hooks.json`); iniciado por Vercel en agosto de 2026, con comité técnico multiempresa. https://vercel.com/changelog/agent-plugins-1-1-brings-portable-hooks-to-agents
- **Evals de agentes** (blog 2026-11-16): no es un producto; Vercel integra Sandbox y AI Gateway con el framework open source Harbor (`harbor[vercel]`). https://vercel.com/blog/agent-evals
- **Vercel X** (2026-11-18) es una aceleradora para fundadores, no un producto.
- Vercel Agent: limpieza de flags (2026-12-14); sigue en beta pública en Pro y Enterprise.
- Inicio de sesión en Vercel con cuenta de Claude (2026-12-16) y Vercel MCP con auth administrada por Claude Enterprise (2026-12-01) (solo título visto).

#### Schedules, Queues, Daemons, Connect
- **Schedules**: sigue en **beta** (doc: "available in Beta on all plans"). Cron Jobs se migrará automáticamente **después del 30-06-2027**, una vez que Schedules sea GA; migración manual opcional pasando de `crons` a la clave `schedules` en `vercel.json` con `"requestMethod": "GET"` (Schedules envía `POST` por defecto). https://vercel.com/changelog/vercel-cron-jobs-will-migrate-to-schedules (2026-12-17)
- **Queues**: sigue en **beta** en todos los planes.
- **Daemons**: sigue en **beta pública** en todos los planes.
- **Vercel Connect**: disponible en todos los planes; nuevos: conector AWS administrado (2026-11-30), webhooks de Jira (2026-12-04), solicitud de conectores para aprobación (2026-12-11).

## A confirmar

No afirmar en lecciones sin revisar antes.

**Frameworks (parte A)**
- **OpenAI Agents SDK v1**: fecha de beta o GA y si llegará a PyPI con el mismo nombre `openai-agents`. Hoy es alpha solo en GitHub Releases; la API cambió entre alphas (namespace, `Runner`, `max_turns`).
- **Strands**: fecha en que la documentación empezó a llamar al SDK "Strands Harness SDK", y si es un cambio de nombre formal. Rutas de import de las vended tools de lectura/escritura de archivos, web fetch, graph y swarm (solo se verificaron `edit`, `http_request`, `notebook`, `shell` y `make_subagent`). Vigencia de `strands.multiagent.Swarm` y `max_handoffs=20` (no se reabrió esa página).
- **Microsoft Agent Framework**: si Microsoft levantó formalmente la recomendación de fijar `agent-framework==1.26.0` (se publicaron 1.27.0 a 1.29.0 después, pero no se encontró un post que lo diga). El post "Engineering Durable AI Agents for Production" (01-12-2026) solo se vio en el índice del blog; nombres de API de la Durable Extension sin verificar. No se encontró anuncio de Agent Framework en Ignite 2026.
- **ADK**: notas de release de TypeScript 2.5 a 2.7, Go v2.10/v2.11 y Kotlin 2.0 a 2.2 (solo se verificaron versiones y fechas en los registros). Vigencia del string de modelo `gemini-flash-latest` usado en los ejemplos.
- **ADK + Bedrock vía LiteLLM**: los ids `bedrock/us.anthropic.claude-sonnet-5` y `bedrock/global.anthropic.claude-opus-5-5` de la ficha no se volvieron a comprobar.
- **LangSmith**: entradas del changelog entre el 31-10 y el 22-11-2026 (la página se leyó solo desde el 23-11). Fecha exacta de eliminación de `langgraph up`.
- **LlamaIndex**: estado de LlamaIndex.TS (npm `llamaindex` sin releases desde 02-12-2025) y si hubo cambios en `AgentWorkflow` (una sola release de core en el período; no se leyeron sus notas).
- **Claude Agent SDK**: changelog de TypeScript 0.3.325 a 0.3.353 y entradas de Python 0.2.195 a 0.2.200 (el CHANGELOG leído llegaba a 0.2.194).
- **Mastra**: posts del blog entre el 31-10 y el 16-11-2026 (paginación no leída). Soporte A2A.
- **CrewAI, LlamaIndex, Pydantic AI, Mastra, Cloudflare Agents, LangGraph, Claude Agent SDK**: la columna A2A de la tabla comparativa sigue "(no verif.)" salvo OpenAI Agents SDK (cliente A2A opcional en 0.28.0 / JS 0.24.0) y LangSmith Agent Server (endpoint A2A).
- **"Decisions"**: APIs de decisión de cada proveedor (OpenAI Decisions API, Gemini Decisions API, Jev): no se revisaron sus docs, solo las integraciones en frameworks.

**Categorías nuevas (parte B)**
- Nombres exactos de la API del SDK TypeScript de **Pi** y de **OpenCode**; API de `pydantic-ai-harness` más allá de `Coder` y `Advisor`.
- Fecha de GA de **AgentCore harness** y de **Lambda durable functions**; nombre del paquete de **Strands Box**.
- Detalle del recap de re:Invent 2026 (la página no devolvió el cuerpo): estados preview/GA de cada ítem.
- Endpoints y nombres de SDK de la **OpenAI Agents API** y de la **Managed Agents API** de Agent Platform.
- Estado formal (GA/preview) de computer use en OpenAI y Gemini.
- Métodos exactos de **Zep v4** y cambios de **Graphiti 1.0**; API del SDK de **Daytona** 2.x y de **Cognee**.
- Nombres de decoradores/clases de las integraciones de **DBOS** y **Restate** con cada framework.
- Si ya existen versiones TS/Go del **Antigravity SDK**.
- Estado de `agent()` en **Stagehand v4**.

**Vercel (parte C)**

Ítems de la lista "A confirmar" de `vercel-2026-11.md` que **ahora están confirmados**:
- **Estado formal de eve** → GA: `eve@1.0.0` (2026-11-15), anuncio 2026-11-17; hoy 1.21.0.
- **`generateObject` / `streamObject` en v7** → siguen exportados y están deprecados; usar `output` en `generateText` / `streamText`.
- **Import de Zod / peer dependency** → `ai@7.1.15` declara `zod: ^3.25.76 || ^4.1.8`; la doc usa `import { z } from 'zod'`.
- **Retención de Workflows por plan** → payloads: Hobby 1 día, Pro 7 días, Enterprise 30 días tras terminar el run. https://vercel.com/docs/workflows/retention
- **Workflows en Hobby** → 50,000 eventos y 1 GB escrito al mes incluidos; en Pro $0.02 por 1,000 eventos, $0.50 por GB escrito, $0.50 por GB-mes retenido. https://vercel.com/docs/workflows/pricing
- **Recursos máximos de Sandbox por plan** → Hobby 4 vCPU / 8 GB, Pro 8 vCPU / 16 GB, Enterprise 32 vCPU / 64 GB. https://vercel.com/docs/vercel-sandbox/pricing
- **Modelos `evaluation` y "decisions"** → son modelos de decisión para `experimental_decide` (30 hoy).
- **Ubicación de `caching: 'auto'`** → `providerOptions.gateway.caching`.
- **Ejemplo completo de `HarnessAgent`** → constructor v2 verificado (sección C).
- **`@ai-sdk/policy-opa`** → existe (2.0.15); la doc describe `opaPolicy`. API no revisada en detalle.

Ítems que **siguen sin confirmar**:
- Monto del crédito gratuito mensual de AI Gateway.
- Estado formal de Chat SDK (`chat@4.49.0`; el sitio ya no dice "beta", pero no hay anuncio de GA).
- Qué pasa al exceder la cuota de Workflows en Hobby.
- Precios de Fluid por región distintos de `iad1`.
- Fecha original del anuncio de AgentKit y lista de componentes.
- API de MCP Apps, Vercel Connect, Daemons y Run SDK.
- Opciones exactas de `checkBotId()`.
- Nombre de los eventos de Next.js Conf / "Ship AI".
- Nombres exactos de las partes de `UIMessage` para razonamiento, archivos, fuentes y datos.
- Descripción literal de v0.
- Opción de `providerOptions.gateway` para Audited ZDR.
- AI Elements: el aviso de deprecación sigue publicado, pero al 20-12-2026 el paquete npm no está marcado como deprecado y no se verificó que la versión de shadcn/ui esté publicada.
- Cambios finos de `chat`, `mcp-handler` y `@vercel/queue` (solo se verificó versión y estado).

## Sin cambios relevantes

**Frameworks**
- **Google ADK (Python)**: `Agent` / `LlmAgent`, `FunctionTool`, `ToolContext`, callbacks, `SequentialAgent` / `ParallelAgent` / `LoopAgent`, `Workflow(edges=...)`, `LiteLlm`, `to_a2a`, CLI `adk web | run | api_server`. Los tres ejemplos Python de la ficha no usan nada eliminado.
- **Strands**: `Agent`, `@tool`, `MCPClient` en `tools=[...]`, `BedrockAgentCoreApp` + `@app.entrypoint`. El patrón agents-as-tools sigue válido (cambia solo el import de `http_request`).
- **LangGraph**: `StateGraph`, `START` / `END`, `InMemorySaver`, `interrupt()` + `Command(resume=...)`, `thread_id`. El ejemplo de la ficha sigue válido en 1.3.x (con Python 3.11+).
- **OpenAI Agents SDK 0.x**: `Agent`, `Runner.run`, `handoff`, `SQLiteSession`, guardrails. El ejemplo de la ficha sigue válido en 0.28.0.
- **Claude Agent SDK**: `query`, `ClaudeAgentOptions`, `AgentDefinition`, proveedores (`CLAUDE_CODE_USE_BEDROCK`, `CLAUDE_CODE_USE_VERTEX`), descripción "Claude Code as a library".
- **Microsoft Agent Framework**: el ejemplo `Agent` + `FoundryChatClient` es idéntico al de la overview actual. Go sigue en preview.
- **CrewAI**: `Agent`, `Task`, `Crew`, `Process.sequential`, Flows. Sigue en 1.15.x.
- **LlamaIndex**: core sigue en 0.14.x.
- **Pydantic AI**: sigue en v2; `RunContext`, Pydantic Graph, MCP, AG-UI.
- **Mastra**: sigue en `@mastra/core` 1.x.
- **Cloudflare Agents**: sigue en 0.x; `Agent`, `routeAgentRequest`, `setState`.
- **AutoGen**: sin releases. **smolagents**: solo un parche. **LiteLLM**: el piso `>=1.84` sigue válido.
- **Contexto 2026 de la ficha**: `adk.dev`, "Gemini Enterprise Agent Platform", "LangSmith Deployment" siguen siendo los nombres vigentes.

**Vercel**
- `ToolLoopAgent`: misma API; default de 20 pasos (`stopWhen: isStepCount(20)`).
- Renombres de v7 (`isStepCount`, `instructions`, `onEnd`, `onStepEnd`, `toolApproval`, `telemetry`): vigentes.
- AI Gateway: sin markup ni platform fee; formato `"proveedor/modelo"`; ids y precios de Anthropic y OpenAI de la tabla sin cambios; ZDR a $0.10 por 1,000 requests.
- Workflow SDK: directivas y primitivas base (`'use workflow'`, `'use step'`, `sleep`, `defineHook`, `createHook`, `createWebhook`, `start`); `@ai-sdk/workflow` sigue en 2.0.x y pide `workflow@5`.
- Sandbox: cuotas de Hobby y precios Pro.
- Schedules, Queues y Daemons: siguen en beta. Vercel Agent: beta pública (Pro y Enterprise).
- `ai-elements` 1.9.1 y `zod` 4.6.7: sin releases nuevos. Node 22+ y solo ESM para `ai@7`.
- No hay AI SDK 8.

## Afirmaciones del sitio que quedaron desactualizadas

### De `docs/research/guia/01-frameworks.md`

| Afirmación de la ficha (cita) | Hecho nuevo (20-12-2026) |
|---|---|
| "Python última **2.13.0 (23-10-2026)**; línea 1.x de mantenimiento (1.39.1)" | `google-adk` **2.17.1 (17-12-2026)**; 1.x en **1.40.0 (18-12-2026)**. |
| "ADK 2.0 GA: Python 19-05-2026, Go 30-06-2026, TS 21-08-2026" | Falta: **Java 2.0.0 (14-12-2026)** y **Kotlin 2.0.0 (07-12-2026)**. Hoy TS 2.7.0, Go v2.11.0, Java 2.0.1, Kotlin 2.2.0. |
| "A2A: `from google.adk.a2a.utils.agent_to_a2a import to_a2a` … consumir con `RemoteA2aAgent` (no verificado nombre). Experimental." | **A2A es estable desde ADK 2.14.0 (07-11-2026)**; `@a2a_experimental` está deprecado (2.17.0). `RemoteA2aAgent` es el nombre correcto (aparece en las notas de 2.15.1). Nuevo CLI `adk generate_agent_card`. |
| Tabla: "Google ADK … A2A: Sí (exp.) … Madurez: Alta (2.13)" | A2A: Sí (estable). Madurez: 2.17. |
| "Python `strands-agents` **1.63.0 (30-10-2026)**; TS `@strands-agents/sdk` 1.23.0" | Python **1.70.0 (15-12-2026)**; TS **1.29.0 (15-12-2026)**; además Rust 0.1.0 (developer preview). |
| Ejemplo: "`from strands_tools import http_request`" | **`strands-agents-tools` está deprecado y sus imports fallan desde 0.9.0 (04-11-2026)**. Usar `from strands.vended_tools.http_request import http_request`. |
| Tabla: "AWS Strands \| Py, TS … Alta (1.63)" | Py, TS y Rust (preview); 1.70. |
| "`langgraph` **1.2.19 (30-10-2026)**; `langchain` **1.4.7**" | `langgraph` **1.3.5 (18-12-2026)**; `langchain` **1.7.0 (15-12-2026)**. Ambos exigen Python 3.11+. |
| "`openai-agents` **0.24.0 (15-10-2026)** (pre-1.0)" | **0.28.0 (18-12-2026)** en PyPI; existe **v1.0.0-alpha.7 (14-12-2026)** solo en GitHub, con namespace `openai_agents` y el loop de Codex embebido. |
| Tabla: "OpenAI Agents SDK … A2A: (no verif.) … Media (0.24)" | 0.28.0 agrega un cliente A2A tipado opcional (JS 0.24.0: cliente A2A 1.0 JSON-RPC en agents-extensions). |
| "Python `claude-agent-sdk` 0.2.176" | **0.2.200 (18-12-2026)**; TS 0.3.353. |
| "Managed Agents = harness alojado por Anthropic." | Ya no es solo alojado por Anthropic: **Self-hosted Managed Agents** (12-11-2026) y **Managed Agents en Amazon Bedrock**, beta (01-12-2026). |
| "**1.0 GA .NET y Python, abril 2026**; Go preview." / Tabla "Alta (1.0)" | Python y .NET en **1.29.0**; Go sigue en preview (`github.com/microsoft/agent-framework-go`). **Agregar aviso: `agent-framework` 1.26.1 y 1.26.2 en PyPI fueron maliciosas (17-11-2026).** .NET 1.29.0 quita `net8.0` / `net9.0`. |
| "Preview: DevUI, hosted agents Foundry, AG-UI, Skills." | Durable Extension pasó a GA (`agent-framework-durabletask` 1.0.0, 09-11-2026); A2A para .NET en RC (08-12-2026). El estado de DevUI, AG-UI y Skills no se volvió a verificar. |
| "**CrewAI** 1.15.33" | **1.15.54 (19-12-2026)**. Agentes conversacionales y agent projects ya no son experimentales; ChromaDB es extra opcional; modelo por defecto `gpt-6-luna`. |
| "**Pydantic AI** v2 … ejecución durable (Temporal, DBOS, Prefect, Restate)" | 2.83.0. La doc lista **diez** motores: Temporal, DBOS, Prefect, Restate, AWS Lambda, Hatchet, Airflow, Absurd, pgtask, Azure Durable Task. Además existe `pydantic-ai-harness` y el CLI Pax. |
| "**Mastra** (TS) `@mastra/core` 1.x: Agents, Workflows, memoria, RAG, evals, OTel." / Tabla "MCP: (no verif.)" | 1.91.0. MCP: sí (servidor MCP incorporado desde 17-11-2026). Nuevo: Mastra Workers (beta) y Mastra Gateway. |
| "**Cloudflare Agents SDK** `agents` 0.x: cada agente es un Durable Object (estado, WebSockets, scheduler, cliente MCP)." | 0.37.1. Ahora incluye harnesses (Pi, OpenCode, Think): `ThinkHarness` reemplazó a `AiSdkHarness` (0.35.0), `PiHarness`, sesiones, tasks, trazas OTLP. |
| "**Vercel AI SDK** `ai` v7: `ToolLoopAgent` (`stopWhen`, `prepareStep`), `HarnessAgent`." | Sigue v7, ahora **7.1** (03-12-2026). Faltan `WorkflowAgent` (con `generate()`), `HarnessAgent` v2 durable, steering, `toolSearch()`, code mode, `experimental_decide`. |
| Tabla: "Vercel AI SDK … Estado / durabilidad: App" | Durabilidad disponible con `WorkflowAgent` (Workflow SDK) y con `HarnessAgent` v2 + `world`. |
| Tabla: "LlamaIndex \| Py, TS" | El paquete npm `llamaindex` no publica desde 02-12-2025; estado de TS a confirmar. |
| "**'Harness' como categoría**: Strands Harness, Microsoft 'Harness Agent', Pydantic AI v2 Harness, `HarnessAgent` en Vercel AI SDK" | Lista incompleta: faltan Deep Agents (`create_deep_agent`), Codex SDK, Pi, OpenCode, Agents SDK v1 de OpenAI (loop de Codex), harnesses de Cloudflare (`ThinkHarness`, `PiHarness`), Restate Harness, y los administrados (AgentCore harness, OpenAI Agents API, Managed Agents de Gemini API, Claude Managed Agents). |

### De `docs/research/vercel-2026-11.md`

| Afirmación del fact sheet (cita) | Hecho nuevo (20-12-2026) |
|---|---|
| "**v7** estable: `ai@7.0.173` (2026-11-13)" (§1) | `ai@7.1.15` (2026-12-18); **AI SDK 7.1** salió el 2026-12-03. |
| "No se encontró un AI SDK 8 ni una beta de v8 en npm" (§11) | Sigue cierto; el blog de 7.1 fija un major al año en junio (el próximo sería junio de 2027). |
| "`@ai-sdk/harness@1.0.184`. Anunciado 2026-06-12" (§1) | `@ai-sdk/harness@2.0.8`; **`HarnessAgent` v2** (spec `HarnessV2`, durable con `world`) desde 2026-12-16. Sigue experimental. |
| "Ejemplo completo de `HarnessAgent` …: solo se verificó el patrón de sesión" (A confirmar) | `new HarnessAgent({ id, harness, world, getSandboxSession })`; `createSession({ sandboxId })`; `permissionMode` → `builtinToolApprovalPolicy`; `@ai-sdk/workflow-harness` deprecado. |
| "`WorkflowAgent.stream()` no tiene tope de pasos" (§13, error 4) | Sigue cierto para `stream()`; ahora existe **`WorkflowAgent.generate()`**, que se detiene a los 20 pasos por defecto. |
| "`@ai-sdk/workflow@2.0.105` (2026-11-13). Requiere `workflow@5`" (§1) | `@ai-sdk/workflow@2.0.137`; peer `workflow ^5.1.0`. |
| "`workflow@5.5.0` (5.0.0 el 2026-09-30)" (§1) | `workflow@5.13.1`; desde 5.8 motor con ejecución especulativa (steps idempotentes), `experimental_rateLimit`, `experimental_lock`, runtime QuickJS sin tope de 25,000 eventos. |
| "`@vercel/sandbox@4.0.0` (2026-11-12)" (§1 y §11) | `@vercel/sandbox@5.4.1`; **5.0.0 eliminó la opción `runtime`** (usar `image`, por ejemplo `vercel/sandbox/node:24`). Un ejemplo con `runtime: 'node24'` falla en v5. |
| "**eve** … npm `latest` = `1.0.0-rc.18` (release candidate)" (§1) | **eve 1.0 GA** (anuncio 2026-11-17); npm `latest` = 1.21.0. |
| "`chat@4.45.0`" (§1) | `chat@4.49.0` (2026-12-14). Estado beta/GA sin confirmar. |
| "`mcp-handler@2.4.0`" (§1) | `mcp-handler@2.6.0` (2026-12-16); trae puente WebMCP experimental. |
| "`@vercel/queue@0.11.0`" (§1) | `@vercel/queue@0.12.1`. Sigue en beta. |
| "(507 modelos el 2026-11-15; 322 de tipo `language`)" (§2) | 549 modelos; 324 `language`; 30 `evaluation`. |
| "`google/gemini-4-argon` \| 2.00 \| 10.00" (§2, tabla) | La API devuelve hoy **4.00 / 20.00**. |
| Tabla de modelos con `openai/gpt-6-astra` como tope de OpenAI (§2) | Existen `openai/gpt-6.2-astra`, `openai/gpt-6.2-sol` (2026-11-17), `openai/gpt-6.3-astra` (2026-12-11), `google/gemini-4-neon` y `google/gemini-helium`. |
| "`caching: 'auto'` … (ubicación exacta de la opción: a confirmar)" (§2 y §13) | `providerOptions.gateway.caching`. |
| "Si la llamada con tu key falla, el gateway reintenta con las keys de Vercel y eso sí se cobra a tus créditos" (§2, BYOK) | Es el default; desde 2026-12-01 se puede apagar "Fallback to Vercel Keys" y hacer fallback solo con keys propias ($0.20 por 1,000 requests exitosas). |
| "**Token Pass** (acceso anticipado para equipos Pro)" (§1) | Disponible en Hobby y Pro; desde 2026-12-18 cuesta $5/mes (Token Pass) o $20/mes (Token Pass Plus). |
| "Schedules: beta pública (2026-11-05). Cron Jobs: 'legacy', se migrará a Schedules" (§1) | Sigue en beta; migración automática de Cron Jobs después del 30-06-2027, cuando Schedules sea GA. |
| "`generateObject` / `streamObject` en v7: … No se confirmó si siguen exportados o están deprecados" | Exportados y deprecados. |
| "No se verificó el rango de peer dependency de `ai@7`" | `zod: ^3.25.76 \|\| ^4.1.8`. |
| Versiones de §3 ("`@ai-sdk/react` 4.0.177 · `@ai-sdk/gateway` 4.0.146 · …") | Ver tabla de versiones de la sección C. |
| "Python `openai-agents` **0.24.0** (PyPI, 2026-10-15) · TypeScript `@openai/agents` **0.22.0** (npm, 2026-11-12)" (§12) | Python **0.28.0 (18-12-2026)**; TS **0.24.0 (18-12-2026)**; v1 en alpha (GitHub). |
| "**Agent Builder queda deprecado y se apaga el 30-nov-2026** … el dashboard/API de Evals pasa a solo lectura el mismo día" (§12) | La fecha ya pasó: **Agent Builder está apagado**. La página de deprecaciones lista el 30-11-2026 como apagado de Agent Builder, de Evals (API y dashboard, Datasets, prompt optimizer, graders) y de `/v1/prompts`. |
| "La guía de agentes de OpenAI presenta tres caminos: Agents API …, Agents SDK … y Responses API" (§12) | Hoy presenta cuatro: Agents API, Agents SDK, Responses API y ChatKit. |
| "TypeScript `@anthropic-ai/claude-agent-sdk` **0.3.325** (npm, 2026-11-13) · Python `claude-agent-sdk` **0.2.182**" (§12) | TS **0.3.353**; Python **0.2.200** (ambos 18-12-2026). |
| "Managed Agents es el harness alojado por Anthropic" (§12) | También self-hosted (12-11-2026) y en Amazon Bedrock, beta (01-12-2026). |
| "**Arrancar hoy con el paquete `ai-elements`**: queda deprecado a fines de noviembre de 2026" (§13, error 18) | La fecha pasó; el aviso sigue publicado pero el paquete npm no está marcado como deprecado al 20-12-2026. A confirmar. |
