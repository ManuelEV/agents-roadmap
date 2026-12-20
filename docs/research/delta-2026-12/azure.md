# Delta Microsoft / Azure: 15-nov-2026 → 20-dic-2026

Complementa `docs/research/azure-2026-11.md` (verificado el 15-nov-2026). Solo lista lo que cambió o se pudo confirmar desde entonces.

**Cómo leer este documento**

- Todas las páginas se abrieron el 2026-12-20. Entre paréntesis va la fecha de la página (`ms.date` en Learn; fecha de publicación en blogs).
- **[directo]** = leído sin intermediario: markdown crudo de `learn.microsoft.com`, JSON de PyPI, NuGet, GitHub Releases y Azure Retail Prices API.
- **[resumen]** = leído a través de un resumidor automático (devblogs, techcommunity, Book of News). Fiable en lo general; re-verificar cifras y estados antes de publicarlos.
- **(no verificado)** = solo visto en fuente secundaria.
- Abreviaturas: `L` = `https://learn.microsoft.com/en-us/azure/foundry` · `AF` = `https://learn.microsoft.com/en-us/agent-framework`.
- La documentación sigue contradiciéndose en varios estados GA/preview. Están marcados como **Conflicto**.

## 0. Lo más importante (leer primero)

| Qué | Antes (ficha de nov) | Ahora | Fuente |
|---|---|---|---|
| **Incidente de seguridad en PyPI** | — | El 17-nov-2026 se publicaron sin autorización `agent-framework` **1.26.1 y 1.26.2** con código que roba credenciales. Retiradas de PyPI. "Version 1.26.0 and earlier are not affected." | devblogs.microsoft.com/agent-framework/microsoft-agent-framework-repository-update/ (2026-11-25) [resumen]; ausencia de 1.26.1/1.26.2 confirmada en pypi.org/pypi/agent-framework/json [directo] |
| Agent Framework Python | 1.26.0 | **1.29.0** (2026-12-18); con cambios *breaking* en 1.27 y 1.28 | PyPI [directo] |
| Hosting de Agent Framework en Foundry | `from agent_framework_foundry_hosting import ResponsesHostServer`; paquete beta | Paquete partido por protocolo. Import: **`from agent_framework.foundry import FoundryChatClient, ResponsesHostServer`**; instalar `agent-framework-foundry-hosting-responses` (RC) | Release python-1.28.0 [directo]; L/how-to/develop/framework-hosted-agents (2026-12-15) [directo] |
| Foundry Control Plane | Preview, botón **Operate** | Renombrado a **Microsoft Foundry governance**; vive en **Manage** (Fleet, Cost, Operations, Compliance). "Operate" ya no es sección del portal | L/control-plane/overview (2026-11-10) [directo]; L/how-to/navigate-from-classic [directo] |
| AI Gateway | Capacidad de Azure API Management | **Azure AI Gateway** es producto independiente y GA (17-nov-2026), con tipo de recurso propio | techcommunity …/4572644 (2026-11-17, act. 2026-12-04) [resumen]; L/configuration/enable-ai-api-management-gateway-portal (2026-11-25) [directo] |
| Modelos OpenAI | Tope: `gpt-6.1-sol` / `gpt-6.1-terra` | Nuevos **`gpt-6.2-sol`** y **`gpt-6.2-astra`** (versión 2026-11-17), GA | L/foundry-models/concepts/models-sold-directly-by-azure [directo] |
| Workflows del portal | "Se retiran el 1-dic-2026" | **Ya retirados**: `410 Gone`, código `workflow_retired` | L/agents/concepts/workflow [directo] |
| Familia `o*` y `codex-mini` | Retiro próximo | Fechas ya pasadas: `o*` 2026-11-19; `codex-mini` **2026-11-17** (la ficha decía 15-nov) | L/openai/concepts/model-retirement-schedule [directo] |
| Tamaños de hosted agents | 0,5–2 vCPU; disco hasta 20 GiB | **0,25 a 16 vCPU** (0,5 a 32 GiB); almacenamiento persistente hasta 100 GiB | L/agents/concepts/hosted-agents (2026-12-16) [directo] |
| Voice agents | Preview | **GA** (con sub-funciones en preview) | L/agents/overview [directo]; devblogs (2026-11-18) [resumen] |
| Computer use, Browser automation, Web search, A2A tool | Etiqueta preview / sin etiqueta | **GA** | devblogs (2026-11-18 y 2026-11-24) [resumen]; títulos de las páginas de tool ya sin "(preview)" [directo] |

## 1. Microsoft Ignite 2026

- **Fechas confirmadas en fuente de Microsoft**: 17–20 de noviembre de 2026, San Francisco y online. Fuente: news.microsoft.com/events/ignite/2026/book-of-news/ [resumen]. Keynote: blogs.microsoft.com/blog/2026/11/17/ignite-2026-building-the-frontier-ecosystem/ (no abierto).
- Posts primarios que resumen lo de agentes:
  - devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/ (2026-11-18, Jeff Hollan) [resumen]
  - devblogs.microsoft.com/foundry/hosted-agents-foundry-agent-service-ignite-2026/ (2026-11-18, actualizado tras el 4-dic) [resumen]
  - devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-ignite-2026/ (2026-11-24, Nick Brady) [resumen]
  - azure.microsoft.com/en-us/blog/continuous-improvement-comes-to-microsoft-foundry/ (no abierto; citado por los anteriores)

## 2. Foundry Agent Service

### 2.1 Cambios de estado

| Pieza | Estado hoy | Nota | Fuente |
|---|---|---|---|
| Voice agents (voice-based prompt agents) | **GA** | "Voice agents are generally available, including WebRTC connections for the `realtime` protocol." Canales: web, Teams Phone, Twilio. **SIP directo, campañas de telefonía, `sub_protocol: "live"`, subagentes inline y `post_call` siguen en preview** (header `Foundry-Features: VoiceAgents=V1Preview`). Sesión máx. 60 min. | L/agents/overview [directo]; L/agents/concepts/limits-quotas-regions (2026-12-11) [directo] |
| Computer use | **GA** | | devblogs 2026-11-18 [resumen] |
| Browser automation | **GA** desde el 19-oct-2026; en Ignite se sumó *action batching* (GA), Live View y Take control. En preview: VNet injection, proxy propio, secretos de Key Vault, Web Bot Auth. | | devblogs 2026-11-24 [resumen] |
| Web search (con Web IQ) | **GA para prompt agents**; soporte en toolbox "coming soon" según el blog, pero la tabla de Learn ya marca Web search = Sí en toolbox (**Conflicto**) | | devblogs 2026-11-18 [resumen]; L/agents/concepts/toolbox-overview (2026-12-12) [directo] |
| A2A tool (saliente) | **GA** | | devblogs 2026-11-18 [resumen] |
| A2A entrante en prompt agents | v1.0 GA, v0.3 preview (sin cambios) | | L/agents/how-to/enable-agent-to-agent-endpoint (2026-12-11) [directo] |
| A2A entrante en hosted agents | **Nuevo: "A2A passthrough (preview)"** | Reenvía JSON-RPC A2A v1.0 nativo al contenedor. Solo v1.0: una request sin selector de versión se sirve como v0.3 y el hosted agent la rechaza. | L/agents/concepts/hosted-agents [directo] |
| Registro de external agents | **GA** | Reemplaza a los "custom agents" (deprecación 7-may-2027 sin cambios) | devblogs 2026-11-24 [resumen]; L/agents/how-to/register-external-agent (2026-12-07) [directo] |
| Routines | **GA** | Un trigger (timer, schedule, evento de GitHub o mensaje de Teams) + una acción (invocar un agente) | L/concepts/general-availability [directo]; L/agents/concepts/routines (2026-12-06) [directo] |
| Insights (análisis de trazas de producción) | **GA** | También para agentes LangGraph, LangChain y CrewAI | devblogs 2026-11-18 [resumen]; tabla de GA [directo] |
| Evaluación multi-turno | **GA** | | devblogs 2026-11-24 [resumen] |
| Microsoft Copilot harness (para prompt agents) | Preview pública | Runtime gestionado opcional; el recurso sigue siendo un prompt agent y se invoca por Responses API | L/agents/how-to/use-tools-skills-copilot-harness (2026-12-11) [directo] |
| Memory | Preview (sin cambios) | API `2025-11-15-preview`, `project_client.beta.memory_stores` | L/agents/how-to/memory-usage (2026-10-06) [directo] |
| Toolboxes | GA (sin cambios) | Nuevo: *tool policies* (preview), dashboard de monitoreo, *shell tool* (preview), catálogo con Snowflake, MongoDB y Databricks | devblogs 2026-11-24 [resumen]; L/agents/concepts/toolbox-overview [directo] |
| Work IQ / Fabric IQ como tools | Preview (sin cambios) | | títulos de L/agents/how-to/tools/work-iq y /fabric-iq [directo] |
| Image generation tool | Preview (sin cambios) | | título de la página [directo] |
| Autopilots | Preview vía programa **Frontier** | Agente con *agent user account* de Entra (correo, calendario, OneDrive, presencia en Teams). Requiere licencia Agent 365 Frontier; cada instancia consume una licencia. | L/agents/concepts/autopilot-overview (2026-08-25) [directo]; L/agents/how-to/agent-365 (2026-12-07) [directo] |
| Agent optimizer | **Conflicto**: "GA since October" (blog 2026-11-24) y "GA" (Book of News) vs "Limited preview" (tabla de GA) vs "(preview)" (L/agents/overview) | Skill optimization y cost optimization: preview | ver "A confirmar" |

### 2.2 Hosted agents

- **Tamaños** (L/agents/concepts/hosted-agents, 2026-12-16) [directo]: 0,25 vCPU/0,5 GiB · 0,5/1 · 1/2 · 2/4 · 4/8 · 8/16 · 16/32. Almacenamiento persistente por sesión: hasta 3 GiB (0,25 vCPU), 6,4 GiB (0,5), 12,8 GiB (1), 28 GiB (2), 60 GiB (4), 100 GiB (8 y 16).
- **Cuota de sesiones concurrentes** por suscripción y región (L/agents/concepts/limits-quotas-regions, 2026-12-11) [directo]: **5.000 en East US 2**; **2.000** en Canada Central, Japan East, North Central US, South Africa North, Southeast Asia, Sweden Central y West US 3; **1.000** en el resto. Una sesión idle o detenida no cuenta.
- **Shared subnet IPs (GA)**: las sesiones comparten IPs de la subred. Estimación: ~60.000 sesiones concurrentes en un `/24`, ~7.500 en un `/27` (antes ~250 por `/24`). devblogs 2026-11-18 [resumen].
- **Network egress controls (GA; reglas *Transform* en preview)**: lista ordenada de reglas allow/deny por host, aplicadas fuera del sandbox; modo **Audit** y luego **Enforce**. Se configuran en el mismo guardrail (RAI policy), API estable `2026-09-01`. L/guardrails/guardrails-overview (2026-12-12) [directo].
- **Idle timeout configurable (GA)**: 2 a 240 min, 15 por defecto (sin cambio de valores). **Long-running resilient execution (GA)**: opt-in; la recuperación re-ejecuta el handler.
- **Preview**: memory snapshots (reduce *cold start*; no conserva `$HOME` entre periodos idle), private CA trust, Azure Policy para egress, APIs de *session compute* (exec, logs, puertos).
- **Hosted agents en tu propio AKS**: preview pública desde el **4-dic-2026**. Solo imágenes de contenedor (no ZIP), AKS Standard con node pool Kata, misma suscripción y región que la cuenta Foundry. devblogs.microsoft.com/foundry/hosted-agents-on-your-own-aks-public-preview/ (2026-12-07) [resumen].
- **Frameworks listados**: Agent Framework, LangGraph, OpenAI Agents SDK, **Claude Agent SDK** (la ficha decía "Anthropic Agent SDK"), Copilot SDK, código propio. Lenguajes: Python y C# (sin cambios). L/agents/overview [directo].
- **Protocolos**: Responses, Invocations, Invocations (WebSocket), Activity (ahora también *native Activity* con handlers del Microsoft 365 Agents SDK en el contenedor) y A2A passthrough (preview). Ruta nueva documentada: `wss://{account}.services.ai.azure.com/api/projects/{project}/agents/{name}/endpoint/protocols/invocations_ws?api-version=v1`.
- Sin cambios: versión inmutable, 100% del tráfico a una versión, sin *traffic splitting*, borrado tras 30 días de inactividad.

### 2.3 Quickstart y CLI

- **Foundry Dev Pack y Foundry CLI (`azd ai`) son GA** (devblogs 2026-11-24 [resumen]). Comandos de instalación sin cambios (`winget install Microsoft.FoundryDevPack`, etc.).
- Quickstart de hosted agent (L/agents/quickstarts/quickstart-hosted-agent, 2026-12-15) [directo]:
  - Requisito: Foundry Dev Pack, que instala **`azd >= 1.37.0`** y las extensiones. **Ya no aparece el paso `azd ext install microsoft.foundry`.**
  - **"Python 3.13 or later" y `uv`**: `azd ai agent run` usa uv para instalar las dependencias bloqueadas (`uv.lock`).
  - Secuencia vigente: `azd ai agent init --template "<…/01-basic/azure.yaml>" --deploy-mode code --src .` → `azd ai agent run` → `azd deploy` → `azd ai agent invoke "…"` → `azd ai agent monitor --follow` → `azd down`. Opción nueva: `--model-deployment <existing-deployment>`.
  - Comandos nuevos citados en el blog: `azd ai agent invoke --local`, `azd ai agent doctor`, `azd pipeline config`.
- Quickstart de prompt agent (L/agents/quickstarts/prompt-agent, 2026-12-03) [directo]: **sin cambios de código** (`pip install "azure-ai-projects>=2.3.0"`, `PromptAgentDefinition(model="gpt-5-mini")`, `create_version`, `get_openai_client(agent_name=…)`).
- CI/CD de prompt agents con `azd` (preview): `azd deploy --all --no-prompt`, `azd ai agent show "$AGENT_NAME" --no-prompt`. devblogs.microsoft.com/foundry/cicd-for-microsoft-foundry-prompt-agents/ (2026-12-15) [resumen].

### 2.4 Paquetes (PyPI) [directo]

| Paquete | Nov | Hoy | Fecha |
|---|---|---|---|
| `azure-ai-projects` | 2.11.0 | **2.12.1** | 2026-12-16 |
| `azure-identity` | 1.27.0 | **1.27.1** | 2026-12-01 |
| `azure-ai-agentserver-responses` | 2.4.0 | **2.5.0** | 2026-12-17 |
| `azure-ai-agentserver-invocations` | 1.3.0 | **1.4.0** | 2026-12-17 |
| `azure-ai-agentserver-core` | 2.3.0 | **2.4.0** | 2026-12-17 |
| `azure-ai-evaluation` | 1.18.12 | 1.18.12 (sin cambios) | 2026-11-12 |
| `azure-ai-agents` | 1.1.0 | 1.1.0 (sin releases) | 2025-08-05 |

- La versión 2.11.0 de `azure-ai-projects` queda confirmada (2026-11-13) [directo]. External agents piden `azure-ai-projects>=2.11.0`.

### 2.5 Publicación

- Modelo que reemplaza a "agent applications" (L/agents/how-to/migrate-agent-applications, 2026-07-21) [directo]: el objeto **Agent** absorbe Agent Application y Deployment. Propiedades nuevas: `agent_endpoint`, `protocol_configuration`, `authorization_schemes`, `version_selector`, `blueprint`, `instance_identity`, `agent_card`. "Creating an agent is the only step needed" para tener endpoint estable e identidad propia; *publicar* ahora significa solo distribuir a M365/Teams. `agent.identity` nulo = agente legacy.
- Publicación en Teams / M365 Copilot (L/agents/how-to/publish-copilot, 2026-11-12) [directo]: mismas opciones **Direct publish** (**Just you** / **People in your organization**) y **Download & customize**. Equivalencia REST: `publishScope` `Shared` o `Tenant`.

## 3. Modelos

### 3.1 OpenAI: GPT-6.2

- `gpt-6.2-astra` (2026-11-17) y `gpt-6.2-sol` (2026-11-17). Contexto 1.050.000 (922.000 in / 128.000 out), salida máx. 128.000. Tool calling "Responses API only". Computer use y orquestación multiagente (preview). L/foundry-models/concepts/models-sold-directly-by-azure [directo].
- GA con Global Standard en 28 regiones, Data Zone Standard (US/EU/APAC) y Global Provisioned. techcommunity …/gpt-6-2-astra-and-gpt-6-2-sol-now-generally-available-in-microsoft-foundry/4574122 (2026-11-17) [resumen].
- Precios Global Standard, US$ por 1M tokens (blog [resumen], coinciden con Azure Retail Prices API `eastus2`, medidores vigentes desde 2026-11-01 [directo]):

| Modelo | Input corto / largo | Input en caché | Output corto / largo |
|---|---|---|---|
| `gpt-6.2-sol` | 2,00 / 4,00 | 0,10 / 0,20 | 10,00 / 15,00 |
| `gpt-6.2-astra` | 8,00 / 16,00 | 0,40 / 0,80 | 40,00 / 60,00 |

- Medidor nuevo: escritura en caché (30 min: `sol` 2,50, `astra` 10,00; 12 h: `sol` 5,00, `astra` 20,00). Data Zone US ≈ +10%, EU/APAC ≈ +20%.
- Cuota Global Standard: Tier 1 = 250 RPM / 250K TPM; otra fila = 1.000 / 1M. L/openai/quotas-limits [directo].
- Disponibilidad en East US 2: comentarios del post dicen que no se puede desplegar ahí **(no verificado)**; la API de precios sí lista medidores en `eastus2`.
- **La tabla de tools de Agent Service sigue sin filas para `gpt-5.6-*`, `gpt-6-*`, `gpt-6.1-*`, `gpt-6.2-*` ni Claude** (L/agents/concepts/limits-quotas-regions, 2026-12-11) [directo].

### 3.2 Retiros (L/openai/concepts/model-retirement-schedule) [directo]

- Ya pasadas: `codex-mini` 2026-11-17; `o1`, `o1-pro`, `o3`, `o3-pro`, `o3-deep-research`, `o3-mini`, `o4-mini` 2026-11-19; `claude-sonnet-4-5` 2026-11-30.
- **Fecha nueva**: `gpt-5.2` → 2027-06-08. **Fecha distinta a la ficha**: `gpt-6.1-terra` → 2027-10-26 (antes que `gpt-6.1-sol`, 2028-03-11).
- `gpt-6-astra` 2028-01-11; `gpt-6-luna`, `gpt-6-sol`, `gpt-6.1-sol` 2028-03-11. `gpt-6.2-*` aún no figura en la tabla.
- Reemplazo sugerido de `gpt-4o` / `gpt-4o-mini` / `gpt-4.1-mini`: `gpt-6-luna` (Global y Data Zone).
- `model-router`: versión `2025-11-18` (GA) se retira 2027-05-20; las preview `2025-08-07` y `2025-05-19`, el 2027-01-27.
- Sin cambios: `gpt-4o` (2024-05-13) 2027-01-14; resto de `gpt-4o`, `gpt-4o-mini`, `gpt-4.1` 2027-04-14; `gpt-5`/`gpt-5-nano` 2027-02-09; `gpt-5-mini`/`gpt-5.1` 2027-07-13; `gpt-5.4` 2027-09-02; `gpt-5.5` 2027-10-26; `gpt-5.6-*` 2028-01-11.

### 3.3 Model router (L/openai/concepts/model-router, 2026-11-20) [directo]

- "As of November 18, 2026, model router version `2025-11-18` routes across **45 models** from OpenAI, Anthropic, Microsoft AI, xAI, DeepSeek, Meta, and Fireworks." 32 regiones en Global Standard, 23 con Data Zone Standard.
- **Auto (preview)**: `model="auto"` sobre el endpoint del recurso o del proyecto, sin crear deployment.
- APIs: Responses, Chat Completions y **Messages API (preview)** en `/anthropic/v1/messages` (solo modelos Claude desplegados en el mismo recurso).
- Nuevo en preview: *session affinity*, uso de tus propios deployments (PTU primero), controles por request (`routing_config.require_parameters`), selección automática dentro de AI Gateway.
- Modos sin cambios: Balanced (por defecto), Quality, Cost. Medidor sin cambios: 0,14 (Global) / 0,154 (Data Zone) por 1M tokens [API de precios, directo].
- Tools no soportadas con `model-router` en Agent Service (fila actual): A2A, Foundry IQ, Azure Functions, Computer Use, Image Generation, Web Search. La ficha listaba "Azure AI Search"; la columna ahora se llama **Foundry IQ**.

### 3.4 Claude y otros

- IDs presentes hoy en L/foundry-models/concepts/claude-models [directo]: `claude-opus-5-5`, `claude-opus-5-5-fast`, `claude-opus-5`, `claude-opus-4-8`, `claude-sonnet-5-5`, `claude-sonnet-5`, `claude-haiku-5-5`, `claude-haiku-4-5` y, nuevos respecto a la ficha, **`claude-fable-5-2`, `claude-fable-5-2-fast`, `claude-fable-5-1`, `claude-fable-5`, `claude-mythos-5-2`, `claude-mythos-5-2-fast`, `claude-mythos-5-1`, `claude-mythos-5`**. La tabla de retiros marca `claude-fable-5`, `claude-fable-5-1` y `claude-mythos-5-1` como Preview (retiro 2027-12-07).
- Sin cambios: CCU vía Azure Marketplace; "Foundry doesn't provide built-in content filtering for Claude models at deployment time."
- **`Microsoft-Decision-1.1`: GA** (modelo de decisión/clasificación con probabilidades calibradas; desde US$ 0,042 por 1M tokens de entrada [resumen]). `MAI-Thinking-1` sigue en Preview (retiro 2027-03-02).
- Catálogo: "more than 11,000 models" (la ficha decía "más de 10.000"). Book of News [resumen].
- Nuevos de partners: `Kimi-K3.1-Pro` (GA, 2026-11-04), modelos de video de fal y Baseten (preview), MAI-Image-2.7 (preview), MAI-Code-2-Flash (preview de acceso limitado).

## 4. Microsoft Agent Framework

### 4.1 Incidente de PyPI y estado del repositorio

- devblogs.microsoft.com/agent-framework/microsoft-agent-framework-repository-update/ (2026-11-25, Dan Taylor) [resumen]:
  - 1.26.1 y 1.26.2 del meta-paquete Python `agent-framework` se publicaron sin autorización el 17-nov-2026. "Both contained code that steals credentials." El código corre al arrancar Python aunque la app no importe el paquete.
  - "The malicious code was in the published packages, not in the repository itself." .NET y Semantic Kernel no afectados.
  - Si se instaló 1.26.1 o 1.26.2: tratar máquina/contenedor/CI como comprometidos, rotar credenciales, reconstruir desde imagen limpia.
  - El repo estuvo privado y volvió a ser público el 30-nov-2026; issues y PRs seguían deshabilitados a la fecha del post. "Microsoft Agent Framework has not been discontinued."
- Incidente relacionado: seis repos de Foundry Local / ONNX Runtime pasaron a privados el 17-nov-2026; Foundry Local volvió a ser público el 10-dic-2026. devblogs.microsoft.com/foundry/foundry-local-repository-update/ (2026-12-14) [resumen].
- Los releases se reanudaron el 8-dic-2026 (1.27.0). No hubo release entre el 12-nov y el 8-dic [PyPI, directo].

### 4.2 Versiones [directo]

| Paquete Python | Nov | Hoy | Estado |
|---|---|---|---|
| `agent-framework` / `agent-framework-core` | 1.26.0 | **1.29.0** (2026-12-18) | Estable. `Requires-Python >=3.11` |
| `agent-framework-foundry` | 1.16.2 | **2.1.0** (2026-12-15) | Estable; **salto de mayor (2.0.0 el 8-dic)** |
| `agent-framework-orchestrations` | 1.4.2 | 1.4.2 | Sin cambios |
| `agent-framework-ag-ui` | 1.8.1 | **1.9.0** (2026-12-18) | Estable |
| `agent-framework-declarative` | 1.5.1 | **2.0.0** (2026-12-08) | Estable |
| `agent-framework-devui` | 1.0.0b261112 | 1.0.0b261208 | Beta |
| `agent-framework-a2a` | 1.0.0b261112 | 1.0.0b261215 | Beta |
| `agent-framework-foundry-hosting` | 1.0.0b261112 | **1.0.0rc1** (2026-12-15) | RC; ahora es el núcleo compartido |
| `agent-framework-foundry-hosting-responses` | — | **1.0.0rc2** (2026-12-18) | RC; nuevo |
| `agent-framework-foundry-hosting-invocations` | — | 1.0.0rc1 (2026-12-15) | RC; nuevo |
| `agent-framework-foundry-hosting-a2a` | — | 1.0.0a261215 | Alpha; nuevo |
| `agent-framework-azurefunctions` / `-durabletask` | "prerelease" | **1.0.0** (2026-11-09) | **Estable (GA)** |
| `mcp` (SDK) | ≥2.2.0 | 2.4.0 (2026-12-18) | |
| `a2a-sdk` | ≥1,<2 | 1.4.1 (2026-12-08) | |

- .NET: `Microsoft.Agents.AI` **1.29.0** (2026-12-07); `Microsoft.Agents.AI.Workflows` 1.29.0; `Microsoft.Agents.AI.Foundry` y `Microsoft.Agents.AI.Hosting.A2A` `1.29.0-preview.261207.1`. NuGet [directo].
- .NET 1.29.0 rompe: agrega `net11.0` y **elimina `net8.0` y `net9.0`**; pasa a `Azure.AI.Projects` 3.0.0 GA; `Microsoft.Agents.AI.A2A` (cliente) llega a release candidate; hosting de Responses se separa en `Microsoft.Agents.AI.Foundry.Hosting.Responses`. GitHub release dotnet-1.29.0 [directo]; devblogs.microsoft.com/agent-framework/a2a-agent-for-net-reaches-release-candidate/ (2026-12-08, no abierto).
- Go: sigue en preview pública, Go 1.26+. Último tag `v0.4.0` (2026-12-10, prerelease). AF/overview/ (2026-10-23) [directo]; GitHub `microsoft/agent-framework-go` [directo].
- **Durable Extension: GA** en .NET y Python. `pip install "agent-framework-durabletask[azure-blob-payloads]"` o `"agent-framework-azurefunctions[azure-blob-payloads]"`; .NET `Microsoft.Agents.AI.DurableTask` y `Microsoft.Agents.AI.Hosting.AzureFunctions`. Ojo: `agent-framework-azurefunctions` exige `Python >=3.13` [PyPI, directo]. devblogs.microsoft.com/agent-framework/engineering-durable-ai-agents-for-production-design-decisions-behind-ga/ (2026-12-01) [resumen].

### 4.3 Cambios que rompen código (Python) — GitHub releases [directo]

**1.27.0 (2026-12-08)**

- `FileCheckpointStorage` rechaza IDs de checkpoint absolutos, con raíz o con letra de unidad ("use relative checkpoint IDs such as `./Round-A`"). `storage_path` sí puede ser absoluto.
- `agent-framework-tools`: rutas completas obligatorias para shells y runtimes de Docker; `confine_workdir` pasa a `disable_workdir_reset_on_each_call`.
- `agent-framework-foundry`: embeddings pasan a la ruta compatible con OpenAI del recurso (`FoundryEmbeddingClient`); se elimina soporte de imágenes y de endpoints legacy `*.inference.ai.azure.com` y `*.models.ai.azure.com`.
- `agent-framework-declarative` 2.0: las continuaciones de *external loop* se guardan por request; runs en checkpoint de una versión anterior no pueden reanudarse.
- Hosting (`agent-framework-hosting*`): `allowed_options` en `responses_to_run()`; usar `WorkflowState` en lugar de `AgentState` para agentes-workflow; errores MCP con texto fijo.
- Con Redis 8, configurar clientes inyectados con `protocol=2`.

**1.28.0 (2026-12-15)**

- "[BREAKING] Split the Foundry hosting release candidate into shared infrastructure and protocol-specific hosts." Tabla de la guía de migración (`python/packages/foundry_hosting/MIGRATION.md`) [directo]:

| Hosts | Paquete |
|---|---|
| `ResponsesHostServer`, `ResponsesWorkflowHostServer` | `agent-framework-foundry-hosting-responses` |
| `InvocationsHostServer`, `InvocationsWorkflowHostServer` | `agent-framework-foundry-hosting-invocations` |
| `A2AHostServer`, `A2AWorkflowHostServer` (experimental) | `agent-framework-foundry-hosting-a2a` |

- "Code that imported hosts directly from `agent_framework_foundry_hosting` must import from `agent_framework.foundry` or from the protocol package module, such as `agent_framework_foundry_hosting_responses`."
- Los hosts de agente rechazan `WorkflowAgent`: un workflow se hospeda con `ResponsesWorkflowHostServer(workflow=<factory>, parse_input=…)`, no con `workflow.as_agent()`.
- `FoundryToolbox` se movió a `agent-framework-foundry` y ya no requiere instalar un host de protocolo; se sigue importando de `agent_framework.foundry`.
- `AgentResponse.text` ahora inserta un salto de línea entre mensajes.

**1.29.0 (2026-12-18)**

- Presupuestos de tokens, costo y tiempo en `AgentLoopMiddleware` (`AgentBudget(max_tokens=…, max_duration=…)`) y *loop signals*. La página lo declara "experimental". AF/agents/looping (2026-12-18) [directo].
- Los spans de tools y prompts incluyen la identidad del servidor MCP.
- `agent-framework-ag-ui`: los eventos `ACTIVITY_SNAPSHOT` de executor dejan de incluir input y datos de finalización.
- `agent-framework-claude` requiere Claude Agent SDK `0.2.158` o superior.

### 4.4 Código de hosting vigente (L/how-to/develop/framework-hosted-agents, 2026-12-15) [directo]

```bash
pip install --pre agent-framework-foundry agent-framework-foundry-hosting-responses azure-identity python-dotenv
```

```python
from agent_framework import Agent
from agent_framework.foundry import FoundryChatClient, ResponsesHostServer
from azure.identity import DefaultAzureCredential
from dotenv import load_dotenv
...
server = ResponsesHostServer(agent)
server.run()          # sigue escuchando en el puerto 8088
```

- Para Invocations: `from agent_framework.foundry import FoundryChatClient, InvocationsHostServer`.
- En .NET: `AddFoundryResponses` + `MapFoundryResponses`.

### 4.5 Otros

- Observabilidad (AF/agents/observability, 2026-12-18) [directo]: variable nueva `ENABLE_MESSAGE_EVENTS` (true por defecto); `enable_instrumentation(enable_message_events=False)`; propagación automática del contexto de traza a servidores MCP vía `params._meta`. Con SDK de OpenTelemetry 1.46+ el export de logs requiere `opentelemetry-instrumentation-logging`.
- Checkpoints (AF/workflows/checkpoints, 2026-12-18) [directo]: los builders de orquestación aceptan un `name` opcional que agrupa los checkpoints; valores por defecto `Concurrent`, `Sequential`, `GroupChat`, `Handoff`, `Magentic`. `FileCheckpointStorage.save()` valida contra `allowed_checkpoint_types` antes de escribir.
- A2A en Agent Framework (AF/integrations/by-component/agent-services/a2a y AF/hosting/self-hosting/a2a/server, 2026-12-10) [directo]: sigue en beta; `pip install agent-framework-a2a "a2a-sdk[http-server]>=1,<2" --pre`; `A2AExecutor(agent, stream=True)` sin cambios.
- Memoria: la deprecación de `MemoryContextProvider`, `MemoryFileStore`, `MemoryStore`, `MemoryIndexEntry` y `MemoryTopicRecord` "for removal after December 31, 2026" sigue vigente; aún no se eliminaron. AF/concepts/agents/conversations/context-providers (2026-11-13) [directo].
- Workflows declarativos: es la ruta oficial para migrar el YAML exportado de los workflows del portal. AF/workflows/declarative (2026-12-11) [directo].

## 5. Identidad y gobierno

### 5.1 Foundry governance (ex Foundry Control Plane)

- "Microsoft Foundry governance, previously known as Foundry Control Plane, is the centralized management experience for enterprise AI fleets." L/control-plane/overview (2026-11-10) [directo].
- Vive en **Manage**: **Fleet** (inventario, actividad, tokens, costo, violaciones de política), **Cost** (con *cost controls* en preview: presupuestos en dólares o tokens que alertan o bloquean), **Operations**, **Compliance** (Azure Policy, recomendaciones de Defender for Cloud, insights de Purview), además de Quota y Gateways.
- Estado según la tabla de GA [directo]: Manage > Fleet, Cost, Operations, Compliance y AI Gateway = **Preview**; Quota = GA.
- Portal: cinco secciones de nivel superior: **Home, Discover, Build, Manage, Docs**. L/how-to/navigate-from-classic (2026-09-11) [directo].
- Un bloqueo por presupuesto devuelve HTTP 429 con `x-ms-budget-cause: budget_exceeded` [resumen].
- **Agent controls (preview pública)**: servicio gestionado que combina reglas deterministas, clasificadores de seguridad y jueces LLM; basado en la *Agent Control Specification* open source. **Guardrails con reglas personalizadas: preview privada.** devblogs 2026-11-24 [resumen]; commandline.microsoft.com/introducing-agent-controls-an-enterprise-control-plane-for-agent-behavior/ (no abierto).

### 5.2 Azure AI Gateway

- GA el 17-nov-2026 como producto independiente ("previously in public preview as the AI Gateway tier of Azure API Management"). techcommunity.microsoft.com/blog/integrationsonazureblog/azure-ai-gateway-is-now-generally-available-ship-faster-stay-in-control/4572644 [resumen].
- "The products share the `Microsoft.ApiManagement` resource provider but use different Azure resource types." learn.microsoft.com/en-us/azure/ai-gateway/overview (2026-10-23) [directo].
- Se crea en `https://ai.gateway.azure.com` o con `az aigateway`. Docs: `ai.gateway.azure.com/docs`.
- GA: alias de modelos sobre Foundry, Azure OpenAI, OpenAI, Anthropic, Amazon Bedrock, Google Vertex AI y endpoints compatibles con OpenAI; ruteo por prioridad/peso con failover; federación de servidores MCP y conversión de OpenAPI/conectores/APIs de APIM a tools MCP; API compatible con OpenAI y Messages API de Anthropic; roles de Entra; Content Safety; OBO para tools; presupuestos y límites de tokens; export OpenTelemetry. Preview: model router, Private Link entrante, integración VNet, uso desde prompt agents de Foundry mediante *model connection*. A2A no se menciona. [resumen]
- Precio [resumen]: 10.000 requests/mes gratis; después US$ 500/mes por gateway (incluye 10M requests) + US$ 20 por millón adicional. Facturación desde el **1-ene-2027**. 17 regiones. (El post se contradice sobre si el nivel gratis es por gateway o por suscripción.)
- En Foundry (L/configuration/enable-ai-api-management-gateway-portal, 2026-11-25) [directo]:
  - Ruta: **Manage > Gateways > Azure AI Gateway**. Los alias seleccionados aparecen en los proyectos como *connected models*. La integración en la UI "is rolling out gradually".
  - "API Management isn't deprecated." Pero la experiencia preview que enlazaba APIM desde Foundry cambió: no se pueden crear enlaces nuevos; los límites de tokens por proyecto ya no se editan en Foundry (se hacen en APIM con policy XML); se eliminó el registro automático de endpoints MCP vía APIM.
  - "Connecting or associating Azure AI Gateway or API Management with a Foundry resource or project doesn't automatically route all Foundry traffic through it."
  - Los guardrails no cubren modelos conectados/BYOM que un prompt agent usa a través de un gateway (L/guardrails/guardrails-overview) [directo].

### 5.3 Entra Agent ID (learn.microsoft.com/en-us/entra/agent-id/whats-new-agent-id, 2026-12-06) [directo]

- Sigue GA. Nuevo en preview:
  - **Dynamic agent risk**: combina señales de Entra ID Protection, Defender y Purview con exposición y *blast radius*.
  - **Local agent authentication**: agentes locales como clientes públicos OAuth (authorization code + PKCE).
  - **Blueprint instance modes**: propiedad inmutable `isSingleInstance` (un Agent ID o varios por tenant).
  - **Client ID Metadata Documents (CIMD)**: un cliente OAuth usa una URL HTTPS de metadatos como client ID; permite que clientes MCP se conecten a servidores MCP protegidos por Entra sin registro previo.
  - Asistente ("wizard") para crear blueprints e identidades en el Entra admin center.
- Guías nuevas: asegurar un agente de Amazon Bedrock y uno de n8n con Agent ID; migrar app registrations y agentes de Copilot Studio a Agent ID.
- Ignite [resumen, Book of News]: **MCP Firewall** (preview, en Global Secure Access); **Microsoft MCP Server for Enterprise** (GA); Agent ID automático para agentes locales descubiertos, empezando por GitHub Copilot CLI y Claude Code (preview).
- Identidad en Foundry (L/agents/concepts/agent-identity, 2026-12-09) [directo]: sin cambios de fondo. Nuevo: esquema de autorización `AgentBlueprint` (preview) para que clientes obtengan tokens con audiencia del blueprint; ID de la app first-party del federated credential: `0736f41a-0425-4b46-bdb5-1563eff02385`. La delegación en nombre del usuario sigue en preview.

### 5.4 Agent 365 (techcommunity.microsoft.com/blog/agent-365-blog/whats-new-in-microsoft-agent-365-ignite-2026/4571753, 2026-11-17, act. 2026-12-02) [resumen]

- Sigue GA para el segmento Commercial, por usuario; al menos un usuario con licencia Agent 365 (learn.microsoft.com/en-us/microsoft-agent-365/overview, 2026-12-03) [directo]. GA anunciado en microsoft.com/security/blog/2026/05/01/… (fecha del blog: 1-may-2026; no abierto).
- GA: **Tools Registry** (plugins, skills, servidores MCP, conectores); gobierno de plugins y skills; descubrimiento de agentes locales y *shadow* con Defender (60+ agentes); protección en runtime de agentes locales en Windows (Defender for Endpoint P2); insights de uso de agentes Microsoft.
- Preview: *Connected platforms* (sincroniza agentes de Salesforce Agentforce, Amazon AgentCore, Google Vertex AI, Databricks, Snowflake, Claude Managed Agents, OpenAI, ServiceNow, etc.) con Entra Agent ID; gobierno de servidores MCP vía Azure AI Gateway y LiteLLM; Purview DLP para agentes locales; gestión multi-tenant; Cost Management.
- Frontier: Agent 365 Business Analytics.

### 5.5 RBAC

- Sin cambios en nombres ni IDs de rol (L/concepts/rbac-foundry, 2026-12-06) [directo]. Nuevo: **scope a nivel de agente** ("Role assignments at this scope are currently evaluated only for agent endpoint access").
- External agents: además de `Foundry User`, rol **Reader** o **Monitoring Reader** sobre Application Insights.

## 6. Guardrails y Content Safety

- "Agent guardrails for content safety in Foundry Agent Service are in preview" — sin cambios. Tabla de riesgos, puntos de intervención (Tool call / Tool response en preview) y `Microsoft.DefaultV2` sin cambios. L/guardrails/guardrails-overview (2026-12-12) [directo].
- **Conflicto de herencia resuelto** (misma página y L/agents/concepts/hosted-agent-guardrails, 2026-12-05) [directo]:
  - Prompt agent (sin Copilot harness): el guardrail del agente reemplaza por completo al del modelo; sin guardrail propio hereda el del deployment.
  - Hosted agent: "A hosted agent uses a guardrail at the agent boundary only when its definition includes `rai_config`. Its model calls still use the model deployment's guardrail."
  - `rai_config` sin `rai_policy_name` usa `Microsoft.DefaultV2`.
  - Con protocolo Invocations hay que configurar además los ajustes de moderación; sin ellos la política no revisa contenido.
- Fallos en abierto documentados: política inexistente en hosted agent; política inexistente en una versión de toolbox; errores del servicio de content safety ("Foundry can pass the request or response through without screening").
- Salida bloqueada en streaming: HTTP 200 y evento terminal `error` con código `content_filter` (la entrada bloqueada sigue siendo HTTP 400).
- **Groundedness detection (preview) en Azure OpenAI se retira el 30-abr-2027.**
- Egress de red: ver 2.2 (se configura en el mismo guardrail).
- Azure AI Content Safety: sin renombre visible (learn.microsoft.com/en-us/azure/ai-services/content-safety/overview, 2026-11-06, título "What is Azure AI Content Safety?") [directo].

## 7. Evaluación, trazas y red teaming

- **Trazas** (L/observability/how-to/trace-agent-setup, 2026-12-15) [directo]: "Tracing is generally available for prompt, hosted, and external agents. Workflow agents are in preview." Ruta para conectar: **Build > Agents > Traces**. Alternativa: **Manage > Project details > Connected resources > Add connection > Application Insights**. La tabla de navegación añade **Build > Traces**, **Build > Monitor** y **Manage > Fleet > Agents**.
- Tabla de GA [directo]: Tracing (incl. Trace Replay) GA; Insights GA; Evaluations GA (algunos evaluadores en preview); **Red teaming GA**; Monitoring Preview; "Convert traces to evaluation datasets" Preview.
- Nuevo en evaluación [resumen, devblogs 2026-11-24]: evaluadores de rúbrica (preview; `builtin.task_level_rubric`); anotación humana sobre trazas (preview); `Microsoft-Decision-1` como juez (preview; requiere `azure-ai-evaluation` 1.18.12+); evaluadores de audio para voice agents; evaluaciones y red teaming programados.
- `azd`: comandos `eval init`, `eval run`, `optimize`, `optimize apply` bajo `azd ai agent` (preview) [resumen, InfoQ citando commandline.microsoft.com] **(no verificado en primaria)**.
- Evaluadores de agentes (L/concepts/evaluation-evaluators/agent-evaluators, 2026-09-30) y guía (L/observability/how-to/evaluate-agent, 2026-10-01): **sin cambios**. IDs impresos: `builtin.task_adherence`, `builtin.task_navigation_efficiency`, `builtin.output_quality`, `builtin.tool_use_quality`, `builtin.coherence`, `builtin.violence`.
- AI Red Teaming Agent (L/concepts/ai-red-teaming-agent, 2026-08-19): página sin cambios de fecha, pero la lista de regiones del red teaming en la nube ahora es **East US 2, France Central, North Central US y Sweden Central** (ya no figura Switzerland West) [directo].

## 8. Conocimiento: Microsoft IQ, Foundry IQ, Work IQ, Fabric IQ, Web IQ

- **Microsoft IQ: GA** como paraguas de Work IQ, Fabric IQ, Foundry IQ y Web IQ ("no new SKU"). Book of News [resumen].
- **Foundry IQ** (devblogs 2026-11-24 [resumen]): GA de las fuentes SharePoint indexado, Azure SQL y carga de archivos; *semantic chunking* y descripciones de imágenes. Preview: knowledge graphs, `Microsoft-Retriever-1`, modelos semánticos de Fabric IQ, etiquetas de Purview. *Managed Foundry IQ* en preview limitada; *Foundry IQ Serverless* "planned to reach GA in December 2026" (no confirmado que haya ocurrido).
- Tabla de GA [directo]: Knowledge (Foundry IQ (Azure AI Search)) = **Partial GA** (API GA; portal Preview). L/agents/concepts/what-is-foundry-iq (2026-11-04) dice lo mismo. Los docs ahora llaman a la tool **"Foundry IQ (Azure AI Search)"**.
- **Work IQ** (learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/, 2026-11-19) [directo]: API con endpoints **A2A, servidor MCP remoto y REST**; "Usage is independent of Microsoft 365 Copilot licensing and available through usage-based billing." El MCP de Work IQ expone 10 tools genéricas. Book of News lo da como GA [resumen]; como tool de Foundry sigue "(preview)" [directo].
- **Web IQ**: GA para todos los clientes de Azure, desde US$ 1 por 1.000 llamadas; modos Auto y Auto Advanced; fuentes Places y Weather GA [resumen].
- **Fabric IQ**: GA en Microsoft Copilot y apps de Fabric; conectores para ChatGPT y Claude en preview [resumen]. Como tool de Foundry: preview.

## 9. Copilot Studio, Microsoft 365 Copilot y Teams (lo que afecta a quien publica)

- **Copilot Managed Runtime: GA**. Los agentes y workflows de Copilot Studio se pueden construir en local y publicar por CLI (preview pública). techcommunity.microsoft.com/blog/copilot-managed-runtime-blog/copilot-managed-runtime-is-now-generally-available-with-additional-new-preview-f/4571846 **(no verificado: solo visto en resultado de búsqueda)**.
- Conexión Copilot Studio → agente de Foundry: sigue en **preview** (learn.microsoft.com/en-us/microsoft-copilot-studio/add-agent-foundry-agent, 2026-08-26, sin cambios) [directo].
- Microsoft 365 Agents SDK: página sin cambios (2026-04-28) [directo]. Novedad en hosted agents: protocolo *native Activity* con handlers del Agents SDK.
- **Microsoft Copilot SDK 2.0: GA** (runtime nativo en Rust, seis lenguajes). Book of News [resumen].
- Plugin de Microsoft Foundry para la app de GitHub Copilot: GA (devblogs 2026-12-14, no abierto).

## 10. MCP y A2A

- MCP en Windows: página sin cambios (learn.microsoft.com/en-us/windows/ai/mcp/overview, 2025-12-06) [directo].
- Azure AI Gateway declara soporte de varias versiones de la spec MCP, "including the latest (July 2026)" [resumen].
- Foundry MCP Server: sigue en preview (L/mcp/get-started, 2026-08-19) [directo].
- A2A: ver 2.1 (tool saliente GA; entrante v1.0 GA en prompt agents; passthrough preview en hosted agents). Sigue sin streaming, solo JSON-RPC en v1.0 y sin configuración en el portal. Retención nueva documentada: tareas A2A 60 días.

## A confirmar

- **Agent optimizer**: GA (blog 2026-11-24 "GA since October"; Book of News) vs "Limited preview" (tabla de GA) vs "(preview)" (L/agents/overview).
- **Voice**: "Voice agents are generally available" (L/agents/overview) vs "Agents — Voice Live: Preview" (tabla de GA).
- Si Microsoft ya retiró la recomendación de quedarse en `agent-framework==1.26.0` tras el incidente (los releases 1.27–1.29 existen; no vi un post que lo diga de forma explícita) y si issues/PRs del repo siguen deshabilitados.
- Disponibilidad real de `gpt-6.2-*` en East US 2 y soporte de tools de `gpt-6.2-*` en Agent Service.
- Precio de Azure AI Gateway: nivel gratis por gateway o por suscripción; precios finales desde el 1-ene-2027.
- Precios de hosted agents en AKS propio (medidores "Hosted on AKS Grp1–7" vigentes desde 2026-12-01 en la API; el blog dice que el cobro empezará durante la preview).
- Estado de Foundry IQ Serverless (GA previsto para diciembre de 2026).
- Copilot Managed Runtime y publicación local de agentes de Copilot Studio (post no abierto).
- Comandos `azd ai agent eval …` y `optimize …` (no vistos en Learn).
- La página L/whats-new-foundry sigue titulada "What's new for August 2026": no sirve como registro de cambios de noviembre-diciembre.
- Las páginas oficiales de precios siguen sin leerse; todo precio sale de blogs [resumen] o de la Retail Prices API.

### Estado de la lista "A confirmar" de la ficha de noviembre

| Ítem de noviembre | Estado hoy |
|---|---|
| Fechas de Ignite 2026 desde fuente de Microsoft | **Confirmado**: 17–20 nov 2026 (Book of News) |
| Versión exacta de `azure-ai-projects` | **Confirmado**: 2.11.0 (2026-11-13); hoy 2.12.1 |
| Modelo que reemplaza a "agent applications" | **Confirmado**: ver 2.5 |
| Registro de "external agents" | **Confirmado**: GA; `ExternalAgentDefinition(otel_agent_id=…)`, `azure-ai-projects>=2.11.0` |
| Conflicto de `cpu` 0.25–4.0 vs 0.5–2 | **Resuelto**: la página de conceptos lista 0,25 a 16 vCPU |
| Conflicto versión de `azd` y nombre de extensión | **Resuelto en el quickstart**: Dev Pack con `azd >= 1.37.0` (otra pestaña dice 1.37.3); ya no se instala la extensión a mano |
| Conflicto "hereda el del modelo" vs "sin `rai_config` corre sin guardrail" | **Resuelto**: ambas son ciertas según el tipo de agente (ver 6) |
| Foundry Control Plane GA o preview | **Confirmado preview**, y renombrado a Foundry governance |
| AI Red Teaming Agent GA o preview | Tabla de GA: "Red teaming: GA". La página de conceptos no cambió |
| Foundry IQ Preview vs Partial GA | **Partial GA** en dos páginas |
| Dónde se ven las trazas | **Build > Agents > Traces** (y **Build > Traces**); "Operate > Tracing" ya no existe |
| "Home" y "Discover" como navegación | **Confirmado**: son secciones de nivel superior |
| Fecha de GA de Agent 365 | Blog de GA fechado 2026-05-01 (URL en Learn); no abierto |
| Estado de Work IQ | GA como API (Book of News); preview como tool de Foundry |
| Estado por tool | Parcial: Computer use, Browser automation, Web search y A2A tool GA por blog; Work IQ, Fabric IQ e Image generation siguen "(preview)" en el título |
| Paquetes durables en prerelease | **Desactualizado**: 1.0.0 estable desde 2026-11-09 |
| Imports `agent_framework.devui` / `agent_framework_ag_ui` | Sin cambios: la doc usa `from agent_framework.devui import serve` y `from agent_framework_ag_ui import add_agent_framework_fastapi_endpoint` |
| `add_fan_out_edges` en Python | Sigue sin aparecer (solo `add_fan_in_edges`); página sin cambios (2026-10-15) |
| Ruta del agent card A2A | Sigue el conflicto: `/.well-known/agent-card.json` (spec y servidor) vs `/.well-known/agent.json` (texto de la zona Python con `A2ACardResolver`) |
| Checkpointing en builders de orquestación | Parcial: los builders aceptan `name` para agrupar checkpoints; no vi `checkpoint_storage=` documentado en todos |
| Python 3.10 vs 3.11 en la guía de hosting | El quickstart de hosted agent ahora pide **Python 3.13 o superior** y `uv` |
| Tools de `gpt-5.6-*`, `gpt-6-*`, `gpt-6.1-*` y Claude en Agent Service | **Sigue sin filas** |
| Functions = "No" para `gpt-5.4`/`gpt-5.5` | **Sigue igual** en la tabla |
| Claude como modelo directo de un agente | Sin confirmar |
| IDs `builtin.*` de intent resolution, tool call accuracy, task completion | Sin cambios (no impresos) |
| Snippet para asignar guardrail a un prompt agent por SDK | No visto |
| Renombre de Azure AI Content Safety | No ocurrió |
| Precios (File Search, Code Interpreter, CCU de Claude, Content Safety Standard, Agent 365) | Sin confirmar |
| Umbral de contexto corto/largo | Sin confirmar |
| Logic Apps como tool | No es tool; es ruta de migración de workflows y puede llamar agentes de Foundry |
| Foundry Local GA | Sin confirmar (GA "on Azure Local" según InfoQ, no verificado) |

## Sin cambios

- Nombres de marca: Microsoft Foundry, Foundry Tools, Foundry Agent Service, Responses API (Agents v2), recurso `Microsoft.CognitiveServices/accounts`.
- Roles RBAC e IDs (`Foundry User`, `Foundry Agent Consumer`, etc.).
- Quickstart de prompt agent y su código (`azure-ai-projects>=2.3.0`, `PromptAgentDefinition`, `create_version`, conversations + responses).
- Rutas de endpoint Responses, Invocations y A2A; agent card en `…/a2a/agentCard/v1.0`.
- Límites fijos: 128 tools por agente, 1.000 versiones por agente, 10.000 archivos, 512 MB por archivo, 100.000 mensajes.
- Idle timeout 2–240 min (15 por defecto); borrado de sesión a los 30 días; state store 30 días.
- Identidad: blueprint + agent identity por agente desde la creación; la identidad nace sin permisos; delegación en preview.
- Guardrails de agentes en preview; `Microsoft.DefaultV2`; tabla de riesgos; MCP y function tools fuera de la moderación de tool call/response (no vi cambios en esa lista).
- Memory en preview. Foundry MCP Server en preview. Copilot Studio → Foundry en preview.
- Precios de cómputo de hosted agents: 0,0994 US$/vCPU-hora y 0,0118 US$/GiB-hora (`eastus`, API de precios, medidores vigentes desde 2026-02-01) [directo].
- Medidor de model router: 0,14 / 0,154 por 1M tokens.
- Agent Framework: API de `Agent`, `@tool`, `FoundryChatClient`, sesiones, middleware, `WorkflowBuilder`, HITL y builders de orquestación (páginas AF con fecha de octubre, sin cambios); `agent-framework-orchestrations` sigue en 1.4.2; DevUI y A2A siguen en beta; Go sigue en preview; `Requires-Python >=3.11`.
- Publicación en Teams / M365 Copilot: mismos pasos del portal.
- Deprecación de "custom agents" el 7-may-2027.
- CLI de recursos (`az cognitiveservices account create …`): página sin cambios (2026-10-26).

## Afirmaciones del sitio que quedaron desactualizadas

Cada fila cita la ficha de noviembre, da el hecho nuevo y nombra la lección de `src/tracks/azure` donde aparece.

| # | Ficha de noviembre | Hecho nuevo | Lección y lugar |
|---|---|---|---|
| 1 | "`agent-framework` **1.26.0** (2026-11-12)"; "fija la versión en `requirements.txt`" | Última: **1.29.0** (2026-12-18). Añadir aviso: 1.26.1 y 1.26.2 fueron maliciosas (17-nov) y están retiradas | `primer-agente/data.ts:8` (`AF_VERSION`), `:433-439`; `primer-agente/index.tsx:300,302,334` |
| 2 | "`from agent_framework_foundry_hosting import ResponsesHostServer`"; "`pip install -U agent-framework agent-framework-foundry-hosting azure-identity python-dotenv`"; paquete "**Beta**" | `from agent_framework.foundry import FoundryChatClient, ResponsesHostServer`; `pip install --pre agent-framework-foundry agent-framework-foundry-hosting-responses azure-identity python-dotenv`; paquete en **RC** | `desplegar/data.ts:129`; `desplegar/index.tsx:104,122`; `mapa/data.ts:486`; `primer-agente/data.ts:439` |
| 3 | "`agent-framework-foundry` 1.16.2" | **2.1.0** (mayor nueva; embeddings y endpoints legacy cambiaron) | `primer-agente/data.ts:434` |
| 4 | "**Foundry Control Plane** … Botón **Operate**. Preview"; portal con "cuatro secciones … **Build**, **Operate**, **Manage** y **Docs**" | Se llama **Microsoft Foundry governance** y vive en **Manage** (Fleet, Cost, Operations, Compliance). Secciones del portal: Home, Discover, Build, Manage, Docs | `mapa/data.ts:129,324-329,583,886`; `desplegar/OperateLabs.tsx:118,151`; `desplegar/index.tsx:178,220`; `gobernar/index.tsx:218,312` |
| 5 | "**AI Gateway** (Azure API Management) … APIM GA; integración Foundry preview"; "**Manage > AI Gateway > Add AI Gateway**; usa Azure API Management (crea una instancia Basic v2). … superar TPM devuelve `429`, superar la cuota `403`" | **Azure AI Gateway** es producto propio y GA (17-nov-2026). En Foundry: **Manage > Gateways > Azure AI Gateway**; los límites de tokens por proyecto ya no se configuran desde Foundry; no se pueden crear enlaces nuevos a APIM desde la UI | `mapa/data.ts:346-351,882-884` |
| 6 | "**Workflows** … Preview, **retiro 1-dic-2026**" | Ya retirados: `410 Gone` / `workflow_retired`. El YAML exportado corre como hosted agent con workflows declarativos de Agent Framework | `mapa/data.ts:91,261-264,659-664`; `herramientas-workflows/index.tsx:172` |
| 7 | "`gpt-6.1-sol` (2026-09-29)" como modelo más nuevo; tabla de precios sin 6.2 | Existen `gpt-6.2-sol` (2,00 / 10,00) y `gpt-6.2-astra` (8,00 / 40,00), versión 2026-11-17 | `mapa/data.ts:155,789-794`; `mapa/index.tsx:115` |
| 8 | "`codex-mini`: **2026-11-15** (hoy)"; "`o1`… **2026-11-19**" como futuro | `codex-mini` se retiró el 2026-11-17; la familia `o*` ya está retirada | `mapa/data.ts:732-734` |
| 9 | "Tamaños documentados: 0,5 vCPU/1 GiB, 1 vCPU/2 GiB, 2 vCPU/4 GiB. Disco por sesión hasta 20 GiB"; conflicto con `azure.yaml` | 0,25 a 16 vCPU (0,5 a 32 GiB); almacenamiento persistente hasta 100 GiB. Conflicto resuelto | `desplegar/data.ts:251-253`; `desplegar/index.tsx:118`; `desplegar/OperateLabs.tsx:13` |
| 10 | "Sesiones concurrentes de hosted agents: 1.000 por suscripción y región (2.000 en East US 2, Sweden Central y otras cinco)" | **5.000 en East US 2**; 2.000 en siete regiones (incluye Sweden Central); 1.000 en el resto | `desplegar/index.tsx:164-165` |
| 11 | "`azd ext install microsoft.foundry`"; "versión mínima de `azd` (1.27.1 … 1.36.0)" | El quickstart usa Foundry Dev Pack (`azd >= 1.37.0`), sin paso de extensión; pide Python 3.13+ y `uv` | `desplegar/data.ts:162`; `desplegar/HostedLabs.tsx:16`; `desplegar/index.tsx:114-115,122` |
| 12 | "**Voice-based prompt agents** … Preview" | **GA** (SIP, campañas y `live` siguen en preview) | `mapa/data.ts:203` |
| 13 | "Browser automation … preview"; "Computer use … preview" | Ambos **GA** | `desplegar/data.ts:95,101` |
| 14 | "Durable Extension … Paquetes en prerelease"; "`pip install agent-framework-azurefunctions --pre`" | **GA**: 1.0.0 estable (PyPI 2026-11-09; anuncio 2026-12-01) | No aparece en lecciones (solo en la ficha); revisar si se menciona al agregar contenido |
| 15 | "Ya no se pueden registrar nuevos [custom agents] … Reemplazo: 'external agents'"; "Registro de 'external agents' (página no abierta)" | External agents: **GA**, con `ExternalAgentDefinition` y `azure-ai-projects>=2.11.0` | `mapa/data.ts:329,719-723` ("su registro no está verificado en este tutorial") |
| 16 | "**Conflicto**: un agente sin guardrail 'hereda el del modelo' vs un hosted agent sin `rai_config` 'runs without a content safety guardrail'" | Resuelto: prompt agent hereda o reemplaza; hosted agent solo tiene guardrail de frontera con `rai_config`, y sus llamadas al modelo siguen usando el guardrail del deployment | `mapa/index.tsx:66`; `gobernar/index.tsx` (sección de guardrails); `gobernar/data.ts:349` |
| 17 | "**Conflicto**: dónde se ven las trazas: **Build > Agents > Traces**, **Observability > Traces** u **Operate > Tracing**" | **Build > Agents > Traces** (también Build > Traces y Manage > Fleet > Agents) | `desplegar/index.tsx:178`; `gobernar/index.tsx:312` |
| 18 | "Foundry IQ … otra página oficial lo marca Preview. A confirmar" | **Partial GA** en ambas páginas (API GA; portal preview) | `mapa/data.ts:176` |
| 19 | "`model-router` figura con 'No' para A2A, Azure AI Search, Azure Functions, Computer Use, Image Generation y Web Search" | Misma lista, pero la columna se llama **Foundry IQ**; el router enruta entre **45 modelos** y suma **Auto (preview)** con `model="auto"` | `mapa/index.tsx:122-126`; `mapa/data.ts:161-164` |
| 20 | "Regiones del red teaming en la nube: East US 2, France Central, Sweden Central, Switzerland West, North Central US" | East US 2, France Central, North Central US, Sweden Central | No aparece en lecciones (grep sin resultados) |
| 21 | "Frameworks: Agent Framework, LangGraph, OpenAI Agents SDK, **Anthropic Agent SDK**, Copilot SDK, propio" | Learn dice **Claude Agent SDK** | Revisar `mapa/data.ts` y `desplegar` si citan la lista (no la encontré literal) |
| 22 | "`azure-ai-projects` 2.11.0"; "`azure-ai-agentserver-responses` / `-invocations` / `-core` 2.4.0 / 1.3.0 / 2.3.0" | 2.12.1; 2.5.0 / 1.4.0 / 2.4.0 | Solo ficha; las lecciones usan `>=2.3.0` (sigue válido) |
| 23 | Línea de tiempo: "**Ignite 2026** … Aún no ocurrió" | Ocurrió el 17–20 nov 2026; agregar hitos (AI Gateway GA, voice GA, GPT-6.2, retiro de workflows, incidente PyPI) | `mapa/data.ts:754-760` (timeline; no tiene entrada de Ignite 2026) y `mapa/data.ts:3,7` (`VERIFIED = '15-nov-2026'`) |

## Fuentes abiertas (2026-12-20)

**Leídas en directo (markdown crudo / JSON)**

- L/agents/overview · L/agents/concepts/hosted-agents (2026-12-16) · L/agents/concepts/limits-quotas-regions (2026-12-11) · L/agents/concepts/workflow · L/agents/concepts/toolbox-overview (2026-12-12) · L/agents/concepts/agent-identity (2026-12-09) · L/agents/concepts/hosted-agent-guardrails (2026-12-05) · L/agents/concepts/routines (2026-12-06) · L/agents/concepts/autopilot-overview (2026-08-25) · L/agents/concepts/agent-optimizer-overview (2026-12-11) · L/agents/concepts/what-is-foundry-iq (2026-11-04)
- L/agents/quickstarts/quickstart-hosted-agent (2026-12-15) · L/agents/quickstarts/prompt-agent (2026-12-03) · L/how-to/develop/framework-hosted-agents (2026-12-15) · L/how-to/develop/install-cli-sdk (2026-08-18)
- L/agents/how-to/enable-agent-to-agent-endpoint (2026-12-11) · L/agents/how-to/publish-copilot (2026-11-12) · L/agents/how-to/migrate-agent-applications (2026-07-21) · L/agents/how-to/register-external-agent (2026-12-07) · L/agents/how-to/agent-365 (2026-12-07) · L/agents/how-to/use-tools-skills-copilot-harness (2026-12-11) · L/agents/how-to/memory-usage (2026-10-06) · títulos de L/agents/how-to/tools/*
- L/concepts/general-availability · L/concepts/rbac-foundry (2026-12-06) · L/how-to/navigate-from-classic (2026-09-11) · L/control-plane/overview (2026-11-10) · L/configuration/enable-ai-api-management-gateway-portal (2026-11-25) · L/whats-new-foundry
- L/guardrails/guardrails-overview (2026-12-12) · L/observability/how-to/trace-agent-setup (2026-12-15) · L/observability/how-to/evaluate-agent (2026-10-01) · L/concepts/evaluation-evaluators/agent-evaluators (2026-09-30) · L/concepts/ai-red-teaming-agent (2026-08-19)
- L/foundry-models/concepts/models-sold-directly-by-azure · L/openai/concepts/model-retirement-schedule · L/openai/concepts/model-router (2026-11-20) · L/openai/quotas-limits (2026-08-20) · L/foundry-models/concepts/claude-models (2026-09-21)
- AF/overview/ (2026-10-23) · AF/agents/looping (2026-12-18) · AF/agents/observability (2026-12-18) · AF/workflows/checkpoints (2026-12-18) · AF/workflows/declarative (2026-12-11) · AF/concepts/agents/conversations/context-providers (2026-11-13) · AF/integrations/by-component/agent-services/a2a (2026-12-10) · AF/hosting/self-hosting/a2a/server (2026-12-10) · AF/integrations/by-component/ui/devui/ (2026-12-10) · AF/integrations/by-component/ui/ag-ui/getting-started (2026-10-23) · AF/concepts/workflows/edges (2026-10-15) · AF/hosting/foundry-hosted-agent (2026-12-15)
- learn.microsoft.com/en-us/entra/agent-id/whats-new-agent-id (2026-12-06) · learn.microsoft.com/en-us/microsoft-agent-365/overview (2026-12-03) · learn.microsoft.com/en-us/azure/ai-gateway/overview (2026-10-23) · learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/ (2026-11-19) · learn.microsoft.com/en-us/microsoft-copilot-studio/add-agent-foundry-agent (2026-08-26) · learn.microsoft.com/en-us/azure/ai-services/content-safety/overview (2026-11-06) · learn.microsoft.com/en-us/windows/ai/mcp/overview (2025-12-06)
- pypi.org/pypi/<paquete>/json de `agent-framework*`, `azure-ai-projects`, `azure-ai-agents`, `azure-identity`, `azure-ai-evaluation`, `azure-ai-agentserver-*`, `mcp`, `a2a-sdk`
- api.nuget.org (registro de `Microsoft.Agents.AI`, `.Foundry`, `.Workflows`, `.Hosting.A2A`)
- api.github.com/repos/microsoft/agent-framework/releases (python-1.27.0, 1.28.0, 1.29.0; dotnet-1.29.0) · api.github.com/repos/microsoft/agent-framework-go/releases · raw.githubusercontent.com/microsoft/agent-framework/…/python/packages/foundry_hosting/MIGRATION.md
- prices.azure.com/api/retail/prices (`eastus2`: medidores `6.2-*` y Model Routers; `eastus`: Foundry Agents Hosted)

**Leídas con resumidor**

- news.microsoft.com/events/ignite/2026/book-of-news/
- devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/ (2026-11-18) · /hosted-agents-foundry-agent-service-ignite-2026/ (2026-11-18) · /whats-new-in-microsoft-foundry-ignite-2026/ (2026-11-24) · /cicd-for-microsoft-foundry-prompt-agents/ (2026-12-15) · /foundry-local-repository-update/ (2026-12-14)
- devblogs.microsoft.com/agent-framework/microsoft-agent-framework-repository-update/ (2026-11-25) · /engineering-durable-ai-agents-for-production-design-decisions-behind-ga/ (2026-12-01)
- techcommunity.microsoft.com: GPT-6.2 GA (…/4574122, 2026-11-17) · Azure AI Gateway GA (…/4572644, 2026-11-17) · Agent 365 en Ignite (…/4571753, 2026-11-17)
- infoq.com/news/2026/11/microsoft-ignite-2026-recap (secundaria; usada para localizar las primarias)

**No encontradas (404)**: L/guardrails/agent-controls-overview
