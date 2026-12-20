# Delta Google — 13-nov-2026 → 20-dic-2026

Base: `docs/research/google-agent-platform-2026-11.md` (verificado 13/14-nov-2026). Todo lo de abajo se consultó el **20-dic-2026** en fuentes primarias, salvo lo marcado "(no verificado)". "Fecha" = fecha que aparece en la página o en el release.

Fuentes recurrentes (abreviadas en el texto):
- **[RN-Plat]** https://docs.cloud.google.com/gemini-enterprise-agent-platform/release-notes (título actual: "Gemini platform release notes"; última entrada 18-dic-2026)
- **[RN-GE]** https://docs.cloud.google.com/gemini/enterprise/docs/release-notes
- **[CL-API]** https://aistudio.google.com/docs/changelog (ai.google.dev/gemini-api/docs/changelog redirige aquí; última entrada 18-dic-2026)
- **[Precios-API]** https://aistudio.google.com/docs/pricing · **[Dep-API]** https://aistudio.google.com/docs/deprecations · **[Modelos-API]** https://aistudio.google.com/docs/models
- **[Versiones-Plat]** https://docs.cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versions · **[Precios-Plat]** https://cloud.google.com/gemini-enterprise-agent-platform/generative-ai/pricing
- **[ADK-CHG]** https://github.com/google/adk-python/blob/main/CHANGELOG.md · **[ADK-REL]** https://github.com/google/adk-python/releases · **[PyPI-ADK]** https://pypi.org/project/google-adk/

---

## 1. Nombres y renombres

- **"Gemini Enterprise Agent Platform" → la documentación ahora dice "Gemini platform"**. Títulos actuales: "Gemini platform overview", "Gemini platform release notes", "Gemini Helium | Gemini platform". No encontré anuncio formal de renombre (ni nota "Change" en [RN-Plat], ni post de blog): es un cambio de marca en la documentación, en curso y mezclado. En [RN-Plat] las entradas hasta el 11-dic-2026 aún dicen "Gemini Enterprise Agent Platform"; desde el 7/8-dic aparece "on the Gemini platform". La página de precios conserva la URL `gemini-enterprise-agent-platform`. Fuentes: https://docs.cloud.google.com/agent-builder/overview · https://docs.cloud.google.com/gemini-enterprise-agent-platform/overview · [RN-Plat].
- Nombres de componentes en el overview actual: "**Studio**" (antes "Agent Studio"), "**Gemini platform Sessions**", "**Gemini platform Memory Bank**", "Agent Runtime" (también escrito "Agent Platform Runtime"), "Managed Agents API on Agent Platform". La API se llama "**Gemini platform API**" (`aiplatform.googleapis.com`, sin cambio de endpoint) en https://adk.dev/deploy/agent-runtime/deploy/. Los roles IAM siguen llamándose "Agent Platform User", etc. ([RN-Plat] 7-dic-2026).
- Nueva base de URL de docs de modelos: `https://docs.cloud.google.com/gemini/platform/models/gemini/helium` (las URLs `vertex-ai/generative-ai/...` y `gemini-enterprise-agent-platform/...` siguen respondiendo).
- Pilares en el overview hoy (sin etiquetas GA/Preview): **Build** = ADK, Studio, Agent Garden, CodeMender, Model Garden, RAG Engine, Vector Search, Managed Agents API (Agents API + Interactions API). **Scale** = Agent Runtime, Sessions, Memory Bank, Code Execution. **Govern** = Agent Registry, Agent Identity, Agent Gateway, **Governance Policies (Content Protection + Semantic governance)**, AI threat and vulnerability scanning, **Verify AI**. **Optimize** = Agent evaluation (Multi-Turn AutoRaters, Online Evaluation), simulación, Observability (Unified Trace Viewer), optimizador de prompts.
- **Gemini Enterprise** (app para empleados): el producto sigue llamándose "Gemini Enterprise" en su documentación ("What is Gemini Enterprise?"). Cambios de nombre alrededor: app móvil "Google Gemini Enterprise" → "**Google Gemini Business**" en Play Store/App Store (8-dic-2026); "Gemini Notebook Enterprise" → "**Gemini Notebook for business**" (12-nov-2026) [RN-GE]. El post de Neon dice "Gemini for business" para la superficie empresarial (https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/, 18-nov-2026). Ver "A confirmar".
- "Agent Designer" ya se llama **Workflow Builder** desde sep-2026 [RN-GE] (anterior al corte; el sitio ya lo usa).

## 2. Modelos Gemini

### 2.1 Lineup de texto/razonamiento hoy

| ID | Estado hoy | Lanzado | Retiro | Input / Output US$ por 1M (API, nivel pagado, Standard) | Nota |
|---|---|---|---|---|---|
| `gemini-4-carbon` | GA | 2026-11-10 | sin fecha | **4.00 / 20.00** (desde 2026-12-01; promo 2/10 terminó 30-nov) | Frontier más capaz. Thinking LOW/MEDIUM/HIGH. Sin free tier. |
| `gemini-4-neon` | **GA (nuevo)** | **2026-11-18** | sin fecha | **3.00 / 15.00**; caché 0.15 | Frontier "equilibrio profundidad/eficiencia". Thinking LOW/MEDIUM/HIGH/**XHIGH** (default HIGH). 1 048 576 tokens. Computer use, code execution, function calling, URL context. `global`, `us`, `eu`. Sin free tier. |
| `gemini-helium` | **GA (nuevo)** | **2026-12-18** | sin fecha | **1.50 / 7.50**; caché 0.075; batch 0.75/3.75 | Sucesor de Hydrogen (sin "4" en el id). 5 niveles en la API: `minimal`, `low`, `medium`, `high` (default), `xhigh`. Free tier en la API. |
| `gemini-4-hydrogen` | GA | 2026-11-12 | sin fecha | 1.50 / 7.50 | Sigue activo; Helium lo "sucede". Thinking LOW/MEDIUM/HIGH/XHIGH; `MINIMAL` o `thinking_budget` → HTTP 400. |
| `gemini-4-argon` | **Deprecado en la Gemini API (2026-12-15)**; en la plataforma cloud sigue listado GA | 2026-10-13 | API: 2026-12-15 · Cloud: "Oct 13, 2027 or later" | 4.00 / 20.00 (desde 2026-12-01) | En la API las peticiones de proyectos existentes se enrutan a `gemini-4-carbon` a precio Carbon; proyectos nuevos no pueden llamarlo. |
| `gemini-3.8-flash` | GA ("generación anterior") | 2026-09-02 | ≥ 2027-09-02 | 0.75 / 3.75 hasta 2026-12-31 → **1.50 / 7.50 desde 2027-01-01** | Sin cambios respecto de nov. Fine-tuning supervisado GA en la plataforma (20-nov-2026). |
| `gemini-3.6-flash`, `gemini-3.7-flash` | corto plazo | jul/ago-2026 | **2027-01-28** (plataforma cloud; reemplazo `gemini-4-hydrogen`) | igual que 3.8 Flash | En la API: 3.7 se enruta a 3.8 Flash. |
| `gemini-3.5-flash` | GA en cloud | 2026-05-19 | ≥ 2027-05-19 (cloud) | cloud: 1.50 / 9.00 | En la Gemini API fue quitado de AI Studio y las peticiones se enrutan a `gemini-3.6-flash` ([Dep-API]). |
| `gemini-3.5-flash-lite` | GA | 2026-07-21 | ≥ 2027-07-21 | 0.30 / 2.50 | Sin cambios. |
| `gemini-2.5-pro` / `gemini-2.5-flash` | retirados | 2025 | cloud 2026-10-20; **API: enrutados desde 2026-12-01** (`2.5-pro`→`gemini-3.8-flash`, `2.5-flash`→`gemini-3.5-flash-lite`) | — | [CL-API] 1-dic-2026. |

Fuentes: [CL-API] (10, 12, 18-nov; 1, 15, 18-dic-2026) · [Precios-API] · [Dep-API] · [Modelos-API] · [Versiones-Plat] · [Precios-Plat] · [RN-Plat] (10, 12, 18-nov; 18-dic-2026) · https://docs.cloud.google.com/gemini/platform/models/gemini/helium.

Detalle:
- **Gemini 4 Neon** — anuncio https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ (18-nov-2026, act. 23-nov; Koray Kavukcuoglu). Pensado para flujos agénticos largos; puede actuar de **orquestador de subagentes Hydrogen en paralelo** en Antigravity (`/swarm`). "High" cuesta ~32 % menos por tarea que Carbon (dato de Google). Variante `gemini-4-neon-cyber-permissive` (23-nov-2026, allowlist programa Fairwind).
- **Gemini Helium** en la plataforma cloud: GA el 18-dic-2026 "to verified enterprise customers in select regions" [RN-Plat]. Ficha: contexto 1 048 576; salida máx. 1 048 576; function calling, code execution, URL context, **computer use**, grounding (Google Search, Maps, Agent Search, Web Grounding for Enterprise, Parallel, Exa), **RAG Engine soportado**, tuning no, **Live API no**, Decisions API no, caché implícita (in-memory y durable), Interactions API + GenerateContent + Chat Completions, Provisioned Throughput, batch, **Deferred tier**; tool retrieval en preview. Precio cloud: 1.50 / 7.50 global; 1.65 / 8.25 no-global; cache write 1.875 [Precios-Plat].
- **Precios cloud vs API**: la plataforma cloud cobra +10 % en endpoints no globales (vigente desde 1-jul-2026). Neon cloud: 3.00/15.00 global, 3.30/16.50 no-global [Precios-Plat].
- **Caché Gemini 4**: desde 4-dic-2026 caché implícita durable (SSD) hasta 12 h sin costo de almacenamiento; **desde 2027-01-12** las escrituras de caché en modelos Gemini 4 se cobran a 1.25× el input base, lecturas a 0.05×, TTL mínimo por defecto 5 min ([CL-API] 4 y 11-dic-2026; [RN-Plat] 12 y 18-nov-2026).
- Desde 13-nov-2026 las completions Gemini 4 de más de 32K tokens se facturan aunque la petición falle después por timeout [Precios-Plat].
- Alias `gemini-flash-latest`: el quickstart de ADK lo sigue usando (https://adk.dev/get-started/python/). La home de adk.dev ahora muestra `gemini-4-neon` en los ejemplos principales (https://adk.dev/). ADK 2.17.1 corrige la resolución de nombres Gemini sin versión [ADK-CHG].

### 2.2 Modelos especializados nuevos (nov–dic 2026)

- **Decisions API + `gemini-decision-1` (11-nov-2026) y `gemini-decision-2` (15-dic-2026)**: clasificación/ruteo/gating/puntuación con **0 tokens de salida**; preguntas tipadas sí/no, opción múltiple y score (1–1000 preguntas por llamada; 2–255 opciones) sobre texto, imagen, audio, video y PDF; devuelve probabilidades calibradas. API `v1beta`; SDK Google Gen AI ≥ 3.2.0 (`decisions.create`). En la plataforma cloud: Preview (15-dic-2026), endpoints `global`, `us`, `eu`. ADK lo usa en `GeminiDecisionsClassifier` (§3). Fuentes: [CL-API] · [RN-Plat] 15-dic-2026.
- **Live / voz**: `gemini-4-live` y `gemini-4-live-translate` (2-dic-2026); **`gemini-live-1` GA (16-dic-2026)**, servido en la **Live Interactions API** (WebRTC `/v1beta/interactions/{id}:webrtc` y WebSocket `wss://generativelanguage.googleapis.com/v1beta/interactions/live`) y en `BidiGenerateContent`; `gemini-live-duplex-1` (v1beta, full-duplex, solo Live Interactions API). Precio `gemini-live-1`: input texto 0.75, audio 3.00 (US$ 0.005/min); output texto 4.50, audio 12.00 (US$ 0.018/min). `gemini-3.8-live` pasa a "generación anterior" (reemplazo `gemini-live-1`). `gemini-2.5-flash-native-audio-preview-12-2025` se apaga 2027-03-31. Fuentes: [CL-API] 2 y 16-dic-2026 · [Precios-API] · [Dep-API].
- **Transcripción**: `gemini-transcribe-1` y `gemini-transcribe-live-1` (10-dic-2026; Transcribe 1 cuesta 37 % menos que `gemini-3.5-transcribe`) [CL-API].
- **Computer use**: no hay modelo dedicado nuevo; es capacidad nativa de Hydrogen/Neon/Helium. GA de Computer Use en la API el 30-oct-2026 (anterior al corte). `gemini-2.5-computer-use-preview-10-2025` apagado (28-jul-2026) [Dep-API] · [CL-API].
- **Embeddings**: sin modelo nuevo. `gemini-embedding-2` GA (22-abr-2026); `gemini-embedding-2-preview` deprecado 6-nov-2026. Provisioned Throughput GA para `gemini-embedding-2` (`us`/`eu`) y `gemini-embedding-001` (11-dic-2026). `text-embedding-004/005` se retiran 2027-04-01 en cloud [Versiones-Plat] · [RN-Plat].
- **Gemma**: sin lanzamiento nuevo en nov–dic 2026 (Gemma 4 es de abr-2026). ADK usa `ollama_chat/gemma4:e4b` como ejemplo local en adk.dev.
- **Otros (no agénticos, para contexto)**: `genie-4` (19-nov-2026), `gemini-omni-1.2-flash` (5-nov-2026), `gemini-nano-banana-3` (8-dic-2026), `lyria-4` (15-dic-2026), `gemini-robotics-er-2-streaming-preview` en Live API (8-dic-2026). Terceros en Model Garden: `meta/muse-ember-1.1` Preview (8-dic-2026), DeepSeek-V4.1-Flash-1017 Preview (16-nov-2026) [CL-API] · [RN-Plat].
- **Agentes administrados de la Gemini API** (sin versiones nuevas): `antigravity-preview-09-2026`, `deep-research-preview-04-2026`, `deep-research-max-preview-04-2026`. Hydrogen pasó a ser el modelo por defecto del agente Antigravity en Managed Agents (12-nov-2026). **Managed Agents Dashboard** en AI Studio (Observe > Agents; interacciones, configuración, triggers Cron/Webhook, archivos de `/workspace`, red y credenciales) lanzado 8-dic-2026 [CL-API] · [Dep-API].

### 2.3 Interactions API (novedades)

- **Tool retrieval (Preview, 19-nov-2026)**: marcar tools con `defer_loading: true` y añadir la tool `{"type": "tool_search"}`; también para servidores MCP remotos. Requiere Gemini 3.6+ [CL-API].
- **Instrucciones de sistema y tools a mitad de conversación (Preview, 3-dic API / 7-dic cloud)**: paso `system_input` con `added_tools` / `removed_tools` sin invalidar la caché del prefijo; modelos Gemini 4 [CL-API] · [RN-Plat].
- **Deferred tier GA (16-nov-2026)** en la plataforma: `service_tier="deferred"`, 50 % de descuento, objetivo 24 h, estado retenido 7 días (`background=true`, `store=true`) [RN-Plat].
- Soporte de archivos Office/OpenDocument y "slicing" de archivos: GA en GenerateContent y Preview en Interactions (8-dic-2026) [RN-Plat].
- El changelog no etiqueta la Interactions API como GA; las entradas recientes siguen en `v1beta` [CL-API].

## 3. ADK

### 3.1 Versiones hoy

| Lenguaje | Versión hoy | Fecha | Fuente |
|---|---|---|---|
| Python `google-adk` | **2.17.1** (línea 1.x: 1.40.0, 2026-12-18) | 2026-12-17 | [PyPI-ADK] · [ADK-REL] |
| Go `google.golang.org/adk/v2` | **v2.11.0** (1.x: v1.12.0) | 2026-12-18 | https://github.com/google/adk-go/releases |
| TypeScript `@google/adk` | **2.7.0** | 2026-12-18 | https://github.com/google/adk-js/releases |
| Java `com.google.adk:google-adk` | **2.0.1** — **ADK Java 2.0.0 salió el 2026-12-14** | 2026-12-18 | https://github.com/google/adk-java/releases/tag/v2.0.0 |
| Kotlin `com.google.adk:google-adk-kotlin-core` | **2.2.0** — **ADK Kotlin 2.0.0 salió el 2026-12-07** | 2026-12-18 | https://github.com/google/adk-kotlin/releases/tag/v2.0.0 |
| ADK Web | 1.0.8 (2026-11-18); 2.0.0-alpha.1 (2026-12-18, pre-release) | | https://github.com/google/adk-web/releases |

- adk.dev muestra banner "Released!" para ADK Java 2.0 y ADK Kotlin 2.0 con workflows de grafo; lista cinco SDKs (Python, TypeScript, Go, Java, Kotlin) (https://adk.dev/ · https://adk.dev/2.0/).
- Python sigue con `Requires-Python >= 3.11` en PyPI (el quickstart de adk.dev dice "Python 3.10 or later": manda PyPI). Extras nuevos visibles en PyPI: `antigravity`, `benchmark`, `daytona`, `e2b`, `opensandbox`, `elevenlabs`, `livekit`, `mongodb`, `redis`, `slack`, `teams`, `oci`, `openai`, `fsspec`.
- Dependencias: ADK 2.16+ admite `google-genai` 3.x (`<4`); `google-genai` va en 3.12.0 (2026-12-18); `google-cloud-aiplatform` 2.13.0 (2026-12-15); `a2a-sdk` 1.4.1 (2026-12-08); `toolbox-core` 1.4.1 (2026-12-16) (PyPI).

### 3.2 Cambios Python 2.15 → 2.17.1 ([ADK-CHG])

**2.15.0 (2026-11-19)**
- **Rompe**: se **eliminó el Visual Agent Builder interactivo de ADK Web** (rutas `/dev/apps/{app_name}/builder*` y `google.adk.cli.built_in_agents`). ADK Web queda para correr, probar, depurar y evaluar. Los agentes creados con el builder son Agent Config YAML y siguen corriendo. Recomendación oficial: crear agentes con un agente de código (Antigravity) + skills de Agents CLI.
- **Rompe (seguridad)**: `McpInstructionProvider` ya no rellena argumentos desde `session.state`; pasar `arguments=` explícito.
- Comportamiento: `DYNAMIC_INSTRUCTION_ROUTING` activo por defecto (instrucciones dinámicas de `load_artifacts`/`load_mcp_resource` van en un mensaje de rol user para mantener cacheable el prefijo; desactivar con `ADK_DISABLE_DYNAMIC_INSTRUCTION_ROUTING=1`). En `run_live` todas las tools corren en tareas de fondo.
- Sesiones: `BufferedSessionService` (experimental) y `BaseSessionService.append_events` (escritura por lotes en segundo plano).
- Artefactos: `FsspecArtifactService` (`gs://`, `s3://`, `file://`, `memory://`) con escritura, borrado y versiones.
- Evaluación: `pass_at_k` / `pass_hat_k` (pass@k vs pass^k) en `multi_run_config`; `adk eval` imprime tabla multi-run por caso; nuevo criterio **`tool_parameter_match`** (`ToolParameterMatchCriterion`, crédito parcial por argumento; emparejado `IN_ORDER`, `EXACT`, `ANY_ORDER`).
- Entornos: `BaseEnvironment.scope` = `EnvironmentScope.SHARED | USER | SESSION`; los métodos reciben `ctx: Context`.
- Integraciones: `GoogleMapsToolset` (`get_street_view_image`, `validate_address`, `reverse_geocode`); `BigQueryToolset.ask_data_insights` acepta `search_scope` (`includeProjectIds`, `includeDatasetReferences`); `CheckGroundingClient`.
- Live: `BaseLlmConnection.send_context_update`. RAG memory hasta 6× más rápido (`VertexAiRagMemoryService`).

**2.15.1 (2026-11-24)**: fixes (Claude con SDK anthropic 1.x/2.x, `RemoteA2aAgent` streaming, Apigee).

**2.16.0 (2026-12-03)**
- **Rompe**: `Workflow.retry_config` queda congelado tras construir (asignarlo después lanza `pydantic.ValidationError`); el `retry_config` de un hijo reemplaza al del workflow. Los hijos estáticos fallidos se reintentan en sitio sin cancelar hermanos.
- Comportamiento A2A: el task store en memoria por defecto de `to_a2a` y `get_fast_api_app(a2a=True)` descarta tareas terminadas tras 1 h (máx. 10 000) y las aísla por usuario creador; para más, pasar `task_store` / `task_store_uri`.
- Nuevos: **`GroundingPlugin`** (experimental, verifica respuestas contra hechos de sesión/turno); **`GridSearchAgentOptimizer`** + `clone_agent_with_params`; **`GeminiDecisionsClassifier`** (Decisions API) para rutear workflows y gates de tools; **`load_skill_from_markdown`**; `EventarcToolset` estable; `adk deploy agent_engine` avisa de display name duplicado y añade **`--update_if_exists`**; métrica `gen_ai.client.inference.duration`; `SECURITY.md`.
- Sandboxes remotos (`DaytonaEnvironment`, `E2BEnvironment`, `OpenSandboxEnvironment`, `AgentEngineEnvironment`): rutas que escapan del workspace lanzan `ValueError`.

**2.16.1 (2026-12-09)**: modelos Live Gemini 4+ soportados; recarga de certificados mTLS y tokens en 401.

**2.17.0 (2026-12-15)**
- `ClassifierNode` con varias preguntas por llamada; `GeminiDecisionsClassifier` contra la Decisions API de la plataforma (`vertexai=True`, IAM/ADC); default `gemini-decision-2`.
- **`to_mcp_server` exporta un `App` completo como servidor MCP**; `include_output_schema` en `McpTool`/`McpToolset`/`McpToolsetConfig` (tope 16 384 caracteres de output schema).
- `RunConfig.enable_live_context_updates` (activo por defecto).
- `FsspecArtifactService.get_authenticated_url` / `get_signed_url`; `BaseEnvironment.release()`; `SessionInput` con eventos precargados; OpenAI SDK 3.x.
- **Seguridad / comportamiento**: A2A **`FileUriPolicy` niega file URIs por defecto** (configurar `file_uri_policy` en `A2aAgentExecutorConfig` / `A2aRemoteAgentConfig` con `FileUriPolicy.allow_prefixes(...)`); validación de `oauth2.state` al reanudar `LlmAgent`; **`ModelArmorPlugin` retiene los chunks SSE hasta terminar el screening de salida** (con screening de salida configurado solo se emite la respuesta final agregada: se pierde el streaming parcial); `AgentEngineSandboxCodeExecutor` ya no lee `session.state['sandbox_name']`.
- Deprecado: `@a2a_experimental`. `GkeCodeExecutor(executor_type="sandbox")` requiere `k8s-agent-sandbox >= 0.5`.

**2.17.1 (2026-12-17)**: reenvío de session id a proxies LiteLLM; nombres Gemini sin versión.

**Agendado diferido**: `ServiceTier.DEFERRED` en `RunConfig` con modelos `use_interactions_api=True` (google-adk ≥ 2.10.0) — GA el 16-nov-2026, 50 % de descuento en inferencia en Agent Runtime, Cloud Run y GKE [RN-Plat].

### 3.3 Dato previo al corte que el fact sheet de nov tiene mal

- **Telemetría**: desde ADK 2.13.0 (2026-10-22) el esquema por defecto es OpenTelemetry GenAI v2 (`otel_semconv_1_44`), que **elimina el span `call_llm`**; para el esquema antiguo: `ADK_TELEMETRY_SCHEMA_VERSION_OPT_IN=otel_semconv_1_36` [ADK-CHG, sección 2.13.0].

### 3.4 Java 2.0 y Kotlin 2.0 (nuevos)

- **Java 2.0.0** (2026-12-14): workflows de grafo (agentes, funciones Java tipadas, tools, workflows anidados), ruteo/paralelo/loops, nodo clasificador, modos de `LlmAgent` (single-turn, task con `finish_task`, chat), reintentos y timeouts por nodo, pausa por input humano, spans `invoke_workflow` / `invoke_node`; el workflow se pasa a `App` como `rootNode`. Rompe: file URIs de terceros pasan a placeholder (`fileUriPolicy(...)`), `ContainerCodeExecutor` sin red y con FS raíz de solo lectura por defecto, `config_path` YAML restringido, clientes HTTP del dev server ya no pueden fijar estado `app:`/`user:`.
- **Kotlin 2.0.0** (2026-12-07): mismos workflows (`Workflow.builder()` desde Java), `JoinNode`, `ClassifierNode` experimental, `NodeConfig` (timeouts/reintentos), `requestInput(...)`, `Runner.runLive` con workflows, `/run_live` en `AdkApiServer`/`AdkDevServer`. Rompe: se eliminan `AgentLoader`/`SingleAgentLoader`/`MultiAgentLoader` (usar `AppLoader`, p. ej. `InMemoryAppLoader`).
- (no verificado) Post de blog "ADK for Java 2.0" de Guillaume Laforge, 16-dic-2026 (vía ppc.land; no abrí el post en developers.googleblog.com).

## 4. Plataforma (ex Vertex AI): Runtime, Sessions, Memory Bank, gobierno, evaluación

Todo de [RN-Plat] salvo que se indique.

- **IAM — cambio que rompe (7-dic-2026)**: los roles amplios **ya no incluyen permisos de Memory Bank ni de Sessions**: `roles/aiplatform.user`, `roles/aiplatform.editor`, `roles/aiplatform.viewer`, `roles/aiplatform.expressUser`, `roles/aiplatform.expressAdmin`. `roles/aiplatform.admin` los conserva. Se quitan 17 permisos (10 `aiplatform.memories.*` / `aiplatform.memoryRevisions.*`; 7 `aiplatform.sessions.*` / `aiplatform.sessionEvents.*`). Roles dedicados: **`roles/aiplatform.sessionUser`**, `roles/aiplatform.sessionEditor`, `roles/aiplatform.sessionViewer`; **`roles/aiplatform.memoryUser`**, `roles/aiplatform.memoryEditor`, `roles/aiplatform.memoryViewer`. No afecta a agentes desplegados en Agent Runtime con Agent Identity o con el service agent por defecto (`roles/aiplatform.reasoningEngineServiceAgent`). Sí afecta a cuentas de usuario y service accounts propias (Agent Runtime, Cloud Run, GKE o local). Corroboración: Agents CLI 1.18.0 (9-dic-2026) corrigió un `403` al crear sesiones administradas concediendo `roles/aiplatform.sessionUser` (https://github.com/google/agents-cli/releases).
- **Agent Gateway**
  - **GKE: Preview** (12-nov-2026), clústeres GKE ≥ 1.37.2-gke.1042000 (canal Rapid), regiones `europe-west1` y `us-central1`.
  - **Application Load Balancer como Agent Gateway: Preview** (7-dic-2026), ALB regional externo o interno, `europe-west1` y `us-central1`; enruta a agentes y servidores MCP en **Cloud Run** (serverless NEG) o a Agent Runtime (NEG regional de Private Service Connect).
  - Cloud Run: entrada por ALB en Preview; salida gobernada (Secure Web Proxy + Direct VPC egress + mTLS) en **Limited Preview** (https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern/gateways/agent-gateway-overview).
  - **Cross-cloud: Limited Preview** (11-nov-2026; EKS, AKS, OpenShift, bare metal; sin costo durante la preview); versiones 0.1.2-preview (11-dic) y 0.1.3-preview (16-dic) con parches de seguridad.
  - **Token management policies: Preview** (8-dic-2026): monitoreo de uso de tokens y presupuestos compartidos por hora/día.
  - Cada instancia gobierna hasta 5 000 recursos de Agent Registry. La página de overview no declara GA para ningún modo; el modo administrado en Agent Runtime y Gemini Enterprise no lleva etiqueta de preview.
- **Semantic governance policies: GA (11-dic-2026)** — restricciones en lenguaje natural sobre agentes y llamadas a tools, aplicadas por el "semantic governance policy engine"; **desde esa fecha el uso activo del motor se factura**. Además: gobierno cross-project con management boundary `AGENT_MANAGEMENT` (10-nov), chequeo de conflictos al guardar (11-dic), **dry run por política** (`dryRun: true`; 16-dic), y **políticas CEL deterministas sobre argumentos de una tool MCP** (`toolCallRule`; Preview, 18-dic).
- **Evaluación de agentes**: Preview de **evaluación basada en entorno en sandboxes Harbor** (15-dic-2026): tareas multi-paso (shell, archivos, skills, código) en contenedores aislados; califica resultado del verificador y trayectoria; métrica opcional `coding_quality_v1`; API `v1beta1` y consola; import de datasets en el módulo `agentplatform` de `google-cloud-aiplatform` ≥ 2.11.0; harness `antigravity-cli`; endpoint regional (no `global`); sin CMEK ni VPC-SC.
- **Agent Studio / Studio**: parche de seguridad SSRF + confused deputy en `/api-proxy` (30-nov-2026); apps web generadas con App Builder antes del 2-sep-2026 deben regenerarse y redesplegarse.
- **Agent Runtime**: sin entradas propias de funcionalidad en el periodo. `adk deploy agent_engine` sigue vigente; salida "AgentEngine created. Resource name: projects/…"; recurso `reasoningEngines/ID`; añade `--update_if_exists` (ADK 2.16.0). Go: `adkgo deploy agentengine -e ./main.go -s NAME -p PROJECT -r REGION -d .` (https://adk.dev/deploy/agent-runtime/deploy/).
- **Memory Bank**: sin cambios funcionales anunciados; la doc nombra `roles/aiplatform.memoryViewer` (lectura) y `roles/aiplatform.memoryEditor` (escritura/generación) sobre el recurso (https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale/memory-bank).
- **Otros**: Verify AI GA por allowlist (9-dic); Provisioned Throughput con context caching GA (11-dic); etiquetas `safety_identifier` por usuario final GA (11-nov); CodeMender v0.20 → v0.28 (soporta Carbon, Hydrogen, Neon y Helium con `--model`; default sigue `gemini-3.8-flash`).

## 5. Gemini Enterprise (producto de usuario final)

Fuente [RN-GE] y las guías de registro (consultadas 20-dic-2026).

- **3-legged OAuth para agentes A2A: GA (13-nov-2026)** — agentes A2A construidos con ADK y desplegados en Agent Runtime se autentican como el usuario ante MCP, servicios de Google Cloud y APIs de terceros; Gemini Enterprise pide el consentimiento, finaliza credenciales con **Agent Identity auth manager** y reanuda la conversación. Requisitos en la guía: `google-adk[agent-identity,mcp]>=2.7.1`, `A2aAgentExecutor`, `roles/agentidentity.user` sobre el auth provider al principal del agente, redirect `https://agentidentitycredentials.googleapis.com/v1/projects/PROJECT_ID/locations/LOCATION/authProviders/AUTH_PROVIDER_NAME/oauthcallback`, continue URI `https://vertexaisearch.cloud.google.com/validateUserId`.
- **Registro de agentes ADK** (https://docs.cloud.google.com/gemini/enterprise/docs/register-and-manage-an-adk-agent): pasos de consola, REST `v1alpha`, cuerpo JSON, compatibilidad de regiones y cuotas (1/usuario/día Standard, 10 Plus, 0 Frontline; cuota `discoveryengine.googleapis.com/agents_tier_enterprise_regional`; HTTP 429) **sin cambios**. Novedad de texto: la página Authorizations puede dejarse vacía si todas las tools protegidas usan Agent Identity auth manager; `icon.content` (Base64) como alternativa a `icon.uri`.
- **Registro A2A** (https://docs.cloud.google.com/gemini/enterprise/docs/register-and-manage-an-a2a-agent): sigue en A2A v0.3 streaming (con SDK 1.x: `a2a.compat.v0_3` en Python, `a2acompat/a2av0` en Go); sigue Pre-GA; tráfico fuera de Agent Gateway; `securitySchemes` ignorados; sin API keys. El botón del paso 2 figura como "**Add Agents**". Extensión opcional `agent_metadata` (`authorName`, `contactEmail`).
- **Workflow Builder**: skills en el paso "Gemini Agent" (9-dic-2026). Historial de versiones de skills GA (12-nov-2026).
- **Antigravity dentro de Gemini Enterprise**: controles de admin para plugins de agente y marketplace de plugins (8-dic-2026; `pluginControls` en `admin_settings.json`); el ajuste `/teamwork` controla también `/swarm` (16-nov-2026); cuotas por usuario para herramientas de desarrollo en Standard y Plus (13-nov-2026).
- Modelos disponibles en la app: Carbon, Neon, Hydrogen, Argon, 3.8 Flash y modelos Claude (entradas de rollout en [RN-GE]).

## 6. MCP Toolbox, MCP administrados, A2A, A2UI, AP2, UCP

- **MCP Toolbox for Databases**: **v1.21.0 (2026-12-18)** (en nov: v1.17.0 del 13-nov). Sin cambios que rompan en v1.17–v1.21 ni cambios de formato de `tools.yaml`. Novedades: integración con Secret Manager y **filtro de tools por archivo allowlist** (v1.21.0); restricción de sources y tools por variables de entorno y config prebuilt `looker-agents` (v1.20.0, 11-dic); parámetros de `execute-sql` de ClickHouse ligados en servidor (v1.18.0, 20-nov); proxy CORS para OAuth del lado cliente (v1.17.0). Repo: https://github.com/googleapis/mcp-toolbox/releases (el repo `googleapis/genai-toolbox` muestra los mismos releases). Cliente Python `toolbox-core` 1.4.1 (2026-12-16).
- **Servidores MCP administrados por Google** (https://docs.cloud.google.com/mcp/supported-products, sin fecha en la página): patrón `https://<servicio>.googleapis.com/mcp`; regional `https://<servicio>.<REGION>.rep.googleapis.com/mcp`; Workspace `https://<servicio>mcp.googleapis.com/mcp/v1` (`drivemcp`, `gmailmcp`, `calendarmcp`); la plataforma expone `aiplatform.googleapis.com/mcp/<toolset>`. Sin etiqueta de preview: BigQuery, Cloud Run, Compute Engine, GKE, Firestore, Pub/Sub, Spanner, IAM, Resource Manager, Cloud Logging, Cloud Monitoring, Cloud SQL, Cloud Storage, entre otros. En Preview: Agent Retrieval, AlloyDB regional, Cloud Billing, Developer Connect, Google Cloud CLI, Security Command Center, Gemini Cloud Assist, etc. No pude determinar qué se añadió después del 13-nov.
- **A2A**: especificación estable **v1.0.1** (2026-05-28); existe el tag **`v1.1.0-rc`** (release candidate) en https://github.com/a2aproject/A2A. SDK Python `a2a-sdk` **1.4.1** (2026-12-08). ADK: A2A estable desde 2.14; nuevos defaults de seguridad en 2.16/2.17 (§3.2).
- **A2UI**: el sitio muestra **A2UI v1.0** con especificación v1.0 (https://a2ui.org/, sin fecha ni etiqueta estable/preview). Renderers oficiales: React, Lit, Angular, Flutter, SwiftUI, Jetpack Compose. Integración bidireccional con MCP Apps. Paquetes recientes: `a2ui-adk` v0.5.0 y `a2ui-agent-sdk` v0.14.1 (2026-12-11), `a2ui-core` v0.9.0 (2026-12-09), CLI v0.7.0 (2026-12-14) (https://github.com/google/A2UI/releases).
- **AP2**: sin release nuevo; último tag **v0.2.0 (2026-04-28)** (https://github.com/google-agentic-commerce/AP2).
- **UCP**: sin release nuevo; última versión **`v2026-08-25`** (https://github.com/Universal-Commerce-Protocol/ucp). El checkout del nuevo agente de Gemini "will soon use" UCP en productos elegibles (§7).
- **WebMCP (Chrome)**: sigue en origin trial (desde Chrome 149; plan 149–156, envío previsto en 157); hubo "Intent to Extend Experiment" el 28-sep-2026. No encontré confirmación de envío a estable (no verificado; búsqueda, no abrí chromestatus).

## 7. Otros lanzamientos de Google para agentes

- **Agents CLI**: estable **1.18.1 (2026-12-18)**; **2.0.0a1/a2 (2026-12-18, alpha)**. La guía ya no lo etiqueta "preview"; dice "Agents CLI 2.0 alpha is out, featuring Agent Command Center" ("Status as of December 2026"). Requisitos sin cambios (uv, Python ≥ 3.11, Node recomendado, macOS/Linux/WSL 2; Windows nativo no soportado oficialmente). Fuentes: https://google.github.io/agents-cli/guide/getting-started/ · https://github.com/google/agents-cli/releases · https://pypi.org/project/google-agents-cli/.
  - 1.x desde nov: 1.14.0 (12-nov) pre-flight checks en `deploy`, `--skip-preflight`; 1.15/1.16 (17 y 24-nov) extensiones movidas a `google/agents-cli-extensions`, `eval run` sin umbrales reporta `NOT GATED`; 1.17.0 (2-dic) plantillas experimentales ADK Java/Kotlin/TypeScript; **1.18.0 (9-dic) proyectos nuevos y jueces de eval usan `gemini-4-hydrogen` por defecto**, y fix de `roles/aiplatform.sessionUser`. ADK Go es GA en Agents CLI desde 1.12.0 (27-oct); Agent Identity es default en proyectos nuevos de Cloud Run desde 1.13.0 (4-nov).
  - **2.0 alpha (rompe flags)**: `agents-cli ui` (**Agent Command Center**: UI web local para construir, depurar, evaluar, desplegar y ver agentes desplegados; incluye playground); `agents-cli deployments` (list, revisions, traces, logs, metrics, alerts); `agents-cli eval` con `runs`, `experiment`, `export`, `annotate`, `labels` (deprecados `eval submit`, `results`, `optimize`, `dataset synthesize`); `agents-cli observability`; `agents-cli telemetry`. **`create --agent` → `--template`**, `setup --agent` → `--coding-agent`; **`agents-cli playground` deprecado en favor de `ui --playground`**; archivos del CLI en `.agents-cli/`.
- **Agent Starter Pack**: v1.0.0 (2026-11-15) (https://github.com/GoogleCloudPlatform/agent-starter-pack/releases).
- **Antigravity** (https://antigravity.google/docs/changelog): app 2.29 → **2.42.0 (17-dic-2026)**; CLI `agy` 1.5.0 → 1.5.30 (12-dic-2026). Hitos: voz y agentes remotos (3-nov); **`/swarm`** equipos de agentes con tablero compartido (preview, 9/10-nov); **Dynamic Workflows** = subagentes en paralelo orquestados en Python, tool `run_workflow` (13/14-nov); SSH a máquinas Linux remotas (17-nov); **Neon es el modelo por defecto** si no se elige (18-nov); **MCP Apps** (20-nov); `agy acp` (servidor para editores); Agent Plugins 1.1.0 y export OpenTelemetry (8-dic); 27 plugins de partners en el Marketplace entre el 11 y el 17-dic; Helium en todos los planes (18-dic). (no verificado) 5 millones de usuarios activos semanales y 80+ plugins nuevos (9to5Google, 5-dic-2026).
- **Jules: se apaga**. Aviso "Jules Turndown" del 29-oct-2026: 11-nov-2026 último día para terminar sesiones, luego solo lectura, **cierre el 31-dic-2026**. Export con Jules Tools (`npm install -g @google/jules`, `jules login`). Sucesor señalado: Google Antigravity (https://jules.google/docs/changelog).
- **Gemini CLI**: v0.74.1 estable (2026-12-17), v0.75.0-preview.1; releases de mantenimiento (sandbox Docker, timeouts de búsqueda web). Sin anuncio de fusión con Antigravity CLI en las notas (https://github.com/google-gemini/gemini-cli/releases).
- **Agente de consumo "Gemini agent"** — "Meet the new Gemini agent, built to stay steps ahead" (Josh Woodward; https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/; la página no muestra fecha; prensa: 14-dic-2026): pestaña **Agent** en la app Gemini (Android, iOS, web, macOS, Windows); EE. UU., Canadá, Australia y Corea del Sur; gratis con límites; trabajo web en segundo plano en **VMs aisladas por hardware sobre "Agent Compute Engine"** de Google Cloud; confirmación por voz o un toque antes de enviar mensajes o pagar; checkout con Google Pay solo en EE. UU. ("will soon use the Universal Commerce Protocol"); Gemini Live con un modelo "Gemini 4 Live".
- **Project Mariner**: (no verificado) cerrado; capacidades absorbidas por Gemini Agent, AI Mode y la Gemini API (prensa: techspot, digitaltrends; fecha citada 4-may-2026, anterior al corte).
- **Firebase Genkit**: `genkit@1.45.0` (2026-12-08), `genkit-cli@1.46.0` (2026-11-30), Go v1.15.0 (2026-12-14), Python v0.13.0 (2026-11-05) (https://github.com/firebase/genkit/releases). No revisé el detalle de cada release.
- **Eventos nov–dic 2026**: no encontré un evento de Google con anuncios de agentes en el periodo; las novedades salieron por release notes y posts sueltos (Neon 18-nov, Gemini agent ~14-dic, Helium 18-dic).

---

## A confirmar

- **Alcance del renombre "Gemini platform"**: ¿es renombre oficial del producto o solo un acortamiento en docs? No hay anuncio. Antes de cambiar el nombre en todo el sitio, revisar un post de cloud.google.com/blog o una nota "Change" en [RN-Plat].
- **"Gemini for business"** (post de Neon) y "Google Gemini Business" (app móvil): ¿renombre en curso de Gemini Enterprise? La documentación del producto sigue diciendo "Gemini Enterprise".
- **`gemini-4-argon` en la plataforma cloud**: [Versiones-Plat] lo lista GA con retiro "Oct 13, 2027 or later" y su ficha no trae aviso; la Gemini API lo deprecó el 15-dic-2026. Confirmar si cloud seguirá el mismo camino.
- **Post oficial de Helium** en blog.google / developers.googleblog.com: no lo encontré (la búsqueda solo devolvió rumores); el lanzamiento sí está en [CL-API], [RN-Plat], [Precios-API], [Precios-Plat] y la ficha del modelo.
- **Regiones de Helium** en cloud y el requisito "verified enterprise customers in select regions": no extraje la lista de regiones.
- **Fecha de retiro de `gemini-4-hydrogen`**: ninguna anunciada; Helium lo "sucede".
- **Niveles de thinking de Helium**: [CL-API] dice 5 (`minimal`…`xhigh`); el changelog de Antigravity dice "four thinking levels".
- **Precios de Agent Runtime, Sessions, Memory Bank, Code Execution, semantic governance y Agent Gateway**: la página de precios se truncó al leerla; no verifiqué si cambiaron. El fact sheet de nov tampoco trae cifras.
- **`gemini-3.5-flash` en la Gemini API** (enrutado a `gemini-3.6-flash`): no sé la fecha del cambio (puede ser anterior al 13-nov).
- **`adk api_server --a2a`**, `adk web --memory_service_uri`, `--otel_to_cloud`: no los reverifiqué en la referencia de CLI; no aparecen como cambiados en el changelog.
- **Estado GA/Preview de Agent Gateway administrado** en Agent Runtime y Gemini Enterprise: la doc no lo etiqueta.
- **A2A v1.1**: solo existe el tag `v1.1.0-rc`; fecha del RC 29-oct-2026 según ppc.land (no verificado).
- **WebMCP**: confirmar en chromestatus si ya salió en Chrome estable.
- **ADK Go / TypeScript**: solo verifiqué números de versión y fechas, no el contenido de los releases.
- **Post "ADK for Java 2.0"** en developers.googleblog.com (16-dic-2026): no abierto.

## Sin cambios

- Agent Runtime: recurso `projects/P/locations/L/reasoningEngines/ID`, `adk deploy agent_engine --project --region --display_name`, mensaje "AgentEngine created…", APIs requeridas (aiplatform + Cloud Resource Manager), `gcloud auth login` + `gcloud auth application-default login`.
- Quickstart de ADK Python: `pip install google-adk`, `adk create my_agent` (genera `agent.py`, `.env`, `__init__.py`), `adk run my_agent`, `adk web --port 8000` desde la carpeta padre, `GOOGLE_API_KEY`, `from google.adk.agents.llm_agent import Agent`, `model='gemini-flash-latest'`.
- ADK 2.x: Workflow Runtime, `Workflow(edges=[...])`, `RequestInput`, modos `chat`/`task`/`single_turn`; no hay cambios en la API de workflows salvo `retry_config` (§3.2). Callbacks y `BasePlugin`: sin cambios de firma.
- `gemini-3.8-flash`: GA, 0.75/3.75 hasta 31-dic-2026 y 1.50/7.50 desde 1-ene-2027 (igual que en nov). `gemini-3.5-flash-lite`: 0.30/2.50. `gemini-4-hydrogen`: 1.50/7.50. Carbon/Argon 4/20 desde 1-dic (ya previsto en nov).
- Registro de agentes ADK en Gemini Enterprise: pasos de consola, endpoint REST `v1alpha`, JSON, cuotas por edición, redirect URIs de OAuth.
- Registro A2A en Gemini Enterprise: A2A v0.3 streaming + `a2a.compat.v0_3`, limitaciones (sin Agent Gateway, Model Armor no automático, `securitySchemes` ignorados), `roles/run.invoker` al service agent de Discovery Engine.
- Agent Gateway cross-cloud: sigue en Limited Preview y solo tráfico saliente.
- MCP Toolbox: formato `tools.yaml` (`kind: source|tool|toolset`), `ToolboxToolset`, sin cambios que rompan.
- Agents CLI 1.x: `uvx google-agents-cli setup`, `agents-cli create … --prototype --yes`, `install`, `playground` (http://127.0.0.1:8080), requisitos de SO.
- AP2 v0.2.0, UCP `v2026-08-25`, A2A v1.0.1: sin versiones estables nuevas.
- Sin modelo nuevo de embeddings ni de Gemma.

## Afirmaciones del sitio que quedaron desactualizadas

Lección = carpeta en `src/tracks/google/`.

1. **Lineup de modelos incompleto.** Fact sheet §2 lista como frontier solo `gemini-4-argon` y `gemini-4-carbon`, y dice de `gemini-4-hydrogen`: «"Modelo de todos los días" para código y flujos agénticos». → Hoy hay además **`gemini-4-neon`** (GA 18-nov, 3/15) y **`gemini-helium`** (GA 18-dic, 1.50/7.50, sucede a Hydrogen). Lecciones: `modelos` (`data.ts`, `index.tsx`, `meta.ts`), y donde se recomienda Hydrogen: `ecosistema`, `gemini-enterprise`, `integrar`, `proyecto-completo`, `workflows` (`DelegationLab.tsx`, `data.ts`).
2. **«`gemini-4-argon` | GA | 2026-10-13 | ≥ 2027-10-13»** → deprecado en la Gemini API el 15-dic-2026 (enruta a `gemini-4-carbon`); en cloud sigue listado GA. Lección: `modelos` (`data.ts` líneas 38 y 84: `model: 'gemini-4-argon'`, `to: '2027-10-13'`).
3. **«`gemini-4-carbon` | corto plazo»** y **«`gemini-4-hydrogen` | corto plazo»** → ambos figuran como GA en release notes y changelog. Lección: `modelos`.
4. **Precios promocionales en presente.** `modelos/index.tsx` 406 y 464: «Argon y Carbon están en promoción hasta el 30-nov-2026…», «Los precios de nov-2026 son promocionales…» → la promo de Carbon/Argon ya terminó (4/20 desde 1-dic); la de 3.8 Flash termina el 31-dic-2026. Añadir: escrituras de caché Gemini 4 a 1.25× desde 12-ene-2027. Lección: `modelos`.
5. **«`gemini-2.5-pro/flash/flash-lite` … 2026-10-20 (ya retirados)»** → correcto para cloud; en la Gemini API el enrutado automático de 2.5 Pro/Flash empezó el 1-dic-2026 y `gemini-2.5-flash-lite` sigue disponible para usuarios previos. Lección: `modelos` (matiz menor).
6. **«Python `google-adk` 2.14.1 (2026-11-12)»** → **2.17.1 (2026-12-17)**. Lecciones: `preparar` (`data.ts` 24, 26, 28: salida de `pip install` y `adk --version`), `desplegar` (`index.tsx` 198: "google-adk 2.14.1", "13 nov 2026"), `proyecto-completo` (`data.ts`), `evaluar`, `sesiones-memoria` (menciones "2.14").
7. **«ADK 2.0 GA: Python 2026-05-19, Go 2026-06-30, TypeScript 2026-08-21»** → añadir **Kotlin 2.0.0 (2026-12-07)** y **Java 2.0.0 (2026-12-14)**. Lecciones: `ecosistema`, `preparar`.
8. **«Spans: `invoke_agent`, `generate_content`, `call_llm`, `execute_tool`»** → `call_llm` ya no se emite con el esquema por defecto desde ADK 2.13.0 (22-oct-2026). Lecciones: `evaluar` (`data.ts` 173 y 176; `index.tsx` 393), `primer-agente` (`data.ts` 128 y 168, títulos "call_llm"), `proyecto-completo` (`data.ts` 59 y 62: "4 call_llm").
9. **Evaluación: lista de criterios y «`MultiRunConfig`/`adk eval` multi-run»** → añadir `tool_parameter_match`, `pass_at_k`/`pass_hat_k`, tabla multi-run por defecto, `GridSearchAgentOptimizer`, y la evaluación en sandboxes Harbor (Preview) de la plataforma. Lección: `evaluar`.
10. **«roles `roles/aiplatform.user` + `roles/storage.admin`»** y **«Rol para invocar el runtime: `roles/aiplatform.user` a quien llama»** → desde el 7-dic-2026 `roles/aiplatform.user` **no** incluye permisos de Sessions ni Memory Bank: quien cree/lea sesiones o memorias desde fuera (usuario local con `VertexAiSessionService`/`VertexAiMemoryBankService`, backend externo, principal federado de AWS) necesita además `roles/aiplatform.sessionUser` y/o `roles/aiplatform.memoryUser`. Lecciones: `preparar` (`index.tsx` 79, 158, 193, 336, 370), `integrar` (`index.tsx` 533, 540, 615; `data.ts`), `desplegar` (`index.tsx` 475), `sesiones-memoria`, `seguridad`, `proyecto-completo`.
11. **«Agent Gateway … GKE/Cloud Run próximamente»** / **«GKE y Cloud Run self-managed "coming soon"»** → GKE en **Preview** (12-nov, `europe-west1` y `us-central1`); Cloud Run con entrada por ALB regional en **Preview** (7-dic) y salida gobernada en Limited Preview. Lecciones: `ecosistema` (`index.tsx` 236), `integrar` (583–584), `seguridad` (467, 706), `proyecto-completo` (`index.tsx` 208).
12. **Govern = «Agent Registry, Agent Identity, Agent Gateway (+ Model Armor), políticas, escaneo de amenazas»** → añadir **semantic governance policies GA y facturadas (11-dic)**, políticas CEL (Preview), token management policies (Preview), Verify AI. Lecciones: `seguridad`, `ecosistema`.
13. **«Vertex AI | Gemini Enterprise Agent Platform»** y **«Agent Studio (low-code)»**, **«habilitar Agent Platform API»** → la documentación ahora dice "Gemini platform", "Studio" y "Gemini platform API" (ver "A confirmar" antes de renombrar). Lecciones: `ecosistema` (`index.tsx`, `meta.ts`), `preparar` (`data.ts`), `desplegar`, `proyecto-completo`.
14. **«## 6. Agents CLI (preview)»** → la guía ya no dice preview; estable 1.18.1; **2.0 alpha** (18-dic) con Agent Command Center (`agents-cli ui`), `create --agent` → `--template` y `playground` deprecado. Desde 1.18.0 los proyectos nuevos usan `gemini-4-hydrogen` por defecto. Lección: `preparar` (`data.ts` 83, 87, 89; `index.tsx` 311 y 357: "Agents CLI (preview)", "Está en preview").
15. **A2A en ADK: «`to_a2a(root_agent, port=8001)`» sin advertencias** → desde 2.16/2.17: task store por defecto acotado (1 h, 10 000, aislado por usuario) y `FileUriPolicy` niega file URIs por defecto. Lecciones: `gemini-enterprise`, `integrar` (si exponen A2A con archivos).
16. **Gemini Enterprise A2A: solo OAuth clásico** → 3-legged OAuth con Agent Identity auth manager es **GA (13-nov)**; el paso Authorizations puede quedar vacío. Lección: `gemini-enterprise` (`index.tsx` ~372; `data.ts`).
17. **Model Armor plugin: «Bloqueo → mensaje de reemplazo…»** → desde ADK 2.17.0, con screening de salida configurado, el plugin retiene los chunks SSE y solo emite la respuesta final agregada. Lecciones: `seguridad` (`data.ts`, `index.tsx`), `integrar`.
18. **ADK Web** (si alguna lección muestra el builder visual de `adk web`) → eliminado en 2.15.0. Revisar capturas simuladas en `primer-agente` y `preparar` (el grep no encontró "Visual Builder" en el track: sin impacto confirmado).
19. **`preparar/index.tsx` 357: «asistentes de código como Claude Code o Gemini CLI»** → sigue válido, pero el asistente que Google recomienda ahora es Antigravity (CLI `agy`); Jules cierra el 31-dic-2026 (el track no menciona Jules ni Mariner: sin impacto).
20. **MCP Toolbox** (versión implícita de nov) → v1.21.0; sin cambios que afecten el YAML de la lección. Lección: `datos` (sin corrección necesaria; opcional mencionar allowlist de tools y Secret Manager).
