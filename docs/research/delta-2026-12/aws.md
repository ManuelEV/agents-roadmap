# AWS — delta de hechos 15-nov-2026 → 20-dic-2026

Complemento de `docs/research/aws-2026-11.md`. Solo lo que **cambió o apareció** después del 15-nov-2026. Todo se abrió el **20-dic-2026** en fuente primaria (What's New de aws.amazon.com con su `postDateTime`, release notes y páginas `.md` de docs.aws.amazon.com, strandsagents.com, PyPI/npm, AWS Price List). Lo que solo vi en fuente secundaria va marcado **(no verificado)**.

Abreviaturas de URL: `WN/` = `https://aws.amazon.com/about-aws/whats-new/` · `AC/` = `https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/` · `BR/` = `https://docs.aws.amazon.com/bedrock/latest/userguide/` · `RN` = `AC/release-notes.html` (secciones "November 2026" y "December 2026"; las release notes solo dan el mes, el día sale del What's New).

---

## 0. re:Invent 2026

- **Fechas**: 30-nov a 4-dic-2026, Las Vegas; más de 60.000 asistentes. Fuente: https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates (actualizada 4-dic-2026). Las fechas exactas 30-nov/4-dic vienen de resultados de búsqueda **(no verificado en página de AWS)**; los What's New de lanzamiento están fechados 29-nov, 30-nov, 1-dic y 2-dic.
- **Keynotes** (https://aws.amazon.com/events/reinvent/sessions/keynotes/, sin fecha): CEO Keynote de **Matt Garman** (con **Peter DeSantis**, SVP Foundational AI, Custom Silicon and Quantum Computing, y **Sam Altman** de OpenAI como invitado); Data & AI Keynote de **Swami Sivasubramanian** (VP Agentic AI and Emerging Technologies); Partner Keynote de **Ruba Borno**; Developer Keynote; Technical Innovations Keynote. Garman fue el martes 1-dic **(día: no verificado, fuente secundaria)**.
- Frase guía del keynote según el blog de AWS: los agentes son "the new super users of AWS"; foco en costo, confianza y seguridad. Recap oficial: https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/ (14-dic-2026).
- Cifras: más de 300.000 organizaciones hacen inferencia en Bedrock; "tens of thousands" de clientes usan AgentCore; casi 6.000 agentes y tools en AWS Marketplace (aboutamazon, 4-dic-2026).

---

## 1. Amazon Bedrock AgentCore

### 1.1 Runtime

- **Platform version V2 es ahora el default** para runtimes nuevos (dic-2026). Los existentes conservan su versión. En GovCloud (US-West) no hay V2 y el default sigue siendo V1. Para seguir en V1: `platformVersion: "V1"` al crear. Fuente: RN "Runtime: New agent runtimes use platform version V2 by default"; `AC/runtime-how-it-works.html#runtime-platform-versions` ("New runtimes default to V2").
- **x86_64 en microVMs V2** (What's New 29-nov-2026: `WN/2026/11/agentcore-runtime-x86-support/`). Campo `cpuConfigurations` en `CreateAgentRuntime` (ej. `cpuConfigurations=[{"architecture": "X86_64"}]`); si se omite, ARM64. Inmutable tras crear. Solo V2, en 14 regiones (tabla de regiones: incluye São Paulo). CLI: `agentcore add runtime ... --platform-version V2 --cpu-configurations '[{"architecture": "X86_64"}]'` (flag añadido en dic-2026, RN "AgentCore CLI: CPU architecture support for Runtime V2"). La imagen debe ser `linux/amd64`.
- **Precios V2 x86 (us-east-1, Price List publicado 30-nov-2026)**: consumo **$0.1505 por vCPU-hora + $0.0199 por GB-hora**; committed baseline $0.1176 + $0.0156. V1 ($0.0895 / $0.00945), V2 ARM consumo ($0.1276 / $0.0169) y V2 ARM committed ($0.0997 / $0.0132): **sin cambio**. Fuente: https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonBedrockAgentCore/current/us-east-1/index.json
- **Regiones de V2 (ARM64)** hoy: todas las de la tabla salvo N. California, Hyderabad y GovCloud; incluye **China (Beijing) y China (Ningxia)**. Fuente: `AC/agentcore-regions.html`.
- **Strands Box en Runtime (Preview)**, 1-dic-2026 (`WN/2026/12/agentcore-runtime-strands-box/`): el agente corre en un sandbox dentro de la microVM; Box revisa cada ruta de archivo, comando, petición HTTP y tool call MCP contra una política **Dogwood**; lo permitido sale por un "Box gateway" de AgentCore que inyecta credenciales desde Identity. Plantilla CLI: `agent-python-strands-box-container`; `--containment private-vpc` para VPC sin salida a internet. Doc: `AC/runtime-get-started-box.html`.
- **Montajes de archivos**: `s3BucketMount` (monta tu bucket S3 con Mountpoint, prefijo con `{runtimeSessionId}`; solo V2; nov-2026); EFS y **S3 Files** en modo PUBLIC sin VPC: preview nov-2026 → **GA dic-2026** (RN; `WN/2026/11/amazon-s3-files-mount-agents-outside-vpc/`, 29-nov-2026). Doc: `AC/runtime-filesystem-configurations.html`.
- **Build warmup hook** (`hooksConfiguration`, V2), imágenes de hasta **10 GB** en V2, hasta **250 conexiones concurrentes** por sesión de 2 vCPU en V2 (150 + 50 por vCPU), métrica `OverheadLatency` en el namespace `AWS/Bedrock-AgentCore` (RN nov-2026; varias pueden ser anteriores al 15-nov).
- **Session pinning**: en V2 microVMs, una sesión creada con identidad de usuario queda fijada a ese usuario (activo por defecto). `AC/runtime-how-it-works.html`.
- **Instances**: 6 regiones más (16-nov-2026: N. California, Londres, París, Estocolmo, Seúl, Canadá Central — `WN/2026/11/agentcore-aws-regions/`); **privileged mode** (18-nov); **nested virtualization** con KVM (19-nov); **EC2 G7** con GPU NVIDIA RTX PRO 4500 Blackwell, `g7.2xlarge`–`g7.48xlarge` (20-nov); GA en GovCloud (US-West) (23-nov). Instances **no** está en São Paulo.
- **AgentCore SDK para Rust** (dic-2026): crate `bedrock-agentcore`; sirve `/invocations` y `/ping`, streaming, Identity. Doc: `AC/agentcore-rust-sdk-reference.html`.
- **Resource control policies (RCP)** de AWS Organizations para recursos de AgentCore (nov-2026). `AC/resource-control-policies.html`.

### 1.2 Harness

- **Connections (Preview)**, 29-nov-2026 (`WN/2026/11/agentcore-connections-preview/`): un administrador elige un connector MCP de un catálogo mantenido por AWS y configura una credencial compartida; el desarrollador adjunta la conexión al harness como tool sin tocar credenciales ni recursos de Gateway. Catálogo (RN): Atlassian, Bright Data, Exa, Firecrawl, GitHub, Linear, PagerDuty, Parallel, Smartsheet, Stripe, Tavily, Zapier; también endpoints MCP públicos compatibles. Doc: `AC/connections.html`.
- **Amazon Ergo en harness** (1-dic-2026, `WN/2026/12/agentcore-harness-amazon-ergo/`): ids `us.amazon.ergo-1.0` o `global.amazon.ergo-1.0` en `bedrockModelConfig`.
- **Auth IAM hacia servidores MCP remotos** (nov-2026); ejemplo citado: Amazon WorkSpaces for AI agents (MCP con tools de computer use).
- Defaults: **sin cambio** (default del servicio `global.anthropic.claude-opus-5`; el CLI escribe `global.anthropic.claude-sonnet-5-5`). `AC/harness-models.html`. Ahora los runtimes que gestiona un harness pueden correr en V2.

### 1.3 Gateway

- **Cuota por defecto de tool-call/tool-list: 2.000 TPS** por gateway y por cuenta (antes 200) — RN nov-2026.
- **AWS Marketplace connector** (`connectorId: "aws-marketplace"`): tools `SearchListings`, `GetListing`, `ListFulfillmentOptions`; `SearchListings` solo devuelve listados con x402. `AC/gateway-target-connector-aws-marketplace.html` (nov-2026).
- **Web Search Tool**: nuevas regiones **Frankfurt** y **Singapur** (dic-2026); connector **1.3.1** con `userLocation.country` y listas de 500 dominios. **Primeras 5.000 consultas/mes gratis** por organización, compartidas entre Web Search Tool y Web Search API (17-nov-2026, `WN/2026/11/bedrock-agentcore-free-web-search-queries/`); después **$7.00 por 1.000** (sin cambio). La Web Search API (`InvokeWebSearch`) sigue en 6 regiones; Web Answer solo us-east-1.
- **Response interceptors en streaming**: `responseInterceptionMode: "STREAM"` + `responseStreamingConfiguration.maxEventsPerInvocation` (nov-2026).
- **`listingFailureMode: "SKIP_FAILED"`** para saltar targets MCP caídos al listar (dic-2026); `_meta.skippedTargets`.
- **Claves de condición `bedrock-agentcore:InboundJwtClaim/*`** (`iss`, `sub`, `aud`, `scope`, `client_id`) para `InvokeGateway` (nov-2026).
- **Outbound con JWT-SVID (Preview)**: el gateway se autentica ante targets MCP, OpenAPI, Runtime y HTTP con un JWT SPIFFE de corta vida en lugar de credenciales guardadas (dic-2026).
- Gateway e Identity están ahora también en las regiones de China. Precios de Gateway: sin cambio.

### 1.4 Identity e "IAM for agents"

- **AWS IAM: agent and workload identity (Preview)**, 1-dic-2026 (`WN/2026/12/aws-iam-agent-workload-identity/`): cada agente recibe una identidad verificable, compatible con **SPIFFE**, encima de su rol IAM. Se referencia en políticas con `aws:OriginIdentity/Subject` y `aws:OriginIdentity/Issuer`; CloudTrail la registra en `userIdentity.onBehalfOf`. Funciona con EKS, AgentCore Runtime y AgentCore Gateway en todas las regiones comerciales.
- En AgentCore (RN dic-2026, preview): al crear un runtime o gateway con un *workload identity template*, AgentCore **no** crea una workload identity de AgentCore Identity para ese recurso; OAuth2, OBO y API keys de AgentCore Identity siguen funcionando. Doc: `AC/runtime-agent-workload-identity.html`.
- "**IAM for agents**" es el paraguas: agent and workload identity + **AWS IAM Credential Broker (Preview)** (29-nov-2026, `WN/2026/11/aws-iam-credential-broker-preview/`: tokens OAuth y API keys para servicios externos; flujos client credentials, authorization code y token exchange; sin costo durante el preview) + **Enterprise-Managed Authorization (EMA) en AWS Sign-In** (17-nov-2026: el IdP emite aserciones ID-JAG que Sign-In cambia por tokens OAuth ligados a roles IAM; simplifica el acceso de agentes al AWS MCP Server). Página: https://aws.amazon.com/iam/agents/
- Identity: soporte de CA privada (19-nov-2026); la política `BedrockAgentCoreRuntimeIdentityServiceRolePolicy` amplió el scope de `GetWorkloadAccessToken*` a todos los recursos.

### 1.5 Policy

- **Guardrails de terceros, GA** (1-dic-2026, `WN/2026/12/agentcore-policy-3-p-guardrails/`): Check Point (Lakera Guard), Netskope AI Guardrails, Rubrik Agent Cloud, SentinelOne Prompt Security, Zscaler AI Guard; CrowdStrike "coming soon". La API key del proveedor va en AgentCore Identity; el proveedor devuelve una detección y la política decide. Un check que no responde **falla cerrado**. No disponible en GovCloud.
- **Guardrails sobre respuestas en streaming**: efectos `interruptOutput`, `redactOutput` y `redactInput` en políticas (RN dic-2026).
- **`originIdentity` en el principal IAM (Preview)**: permite permitir/denegar un agente concreto aunque varios compartan rol (`subject`, `subjectType`, `issuer`).
- Página de precios: "Your first 100 temporal policies per policy engine incur no additional authorization charges". Precio por autorización ($0.000025) y generación ($0.13 por 1.000 tokens): sin cambio.
- **AWS Greenlight (Preview)**, 1-dic-2026 (`WN/2026/12/aws-greenlight-preview`): servicio de *automated reasoning* que convierte políticas y procedimientos en reglas deterministas, detecta huecos y conflictos, y **despliega las políticas a AgentCore Gateway y a Strands Box**. Se distribuye como *power* de Kiro y plugin de Claude Code y Codex. Regiones: N. Virginia, Ohio, Oregon, Frankfurt, Irlanda, Estocolmo, Sídney. https://aws.amazon.com/greenlight

### 1.6 Memory

- **Retención de corto plazo hasta 10 años** (antes 1 año), 17-nov-2026 (`WN/2026/11/amazon-bedrock-agentcore-memory-10-year-retention`). Se fija en el recurso memory y se aplica a cada evento al crearse.
- **Full session summaries** con la estrategia de summary, sin configuración extra (17-nov-2026); filtrables por tipo de registro.
- Precios de Memory: sin cambio (Price List 30-nov-2026).

### 1.7 Evaluations, Optimization y Observability

- **Nuevo esquema de precios de Evaluations** (anunciado 1-dic-2026 como "10x" menos en built-in y "3x" menos en custom: `WN/2026/12/agentcore-agent-fleet-cost-visibility/`). Página de precios hoy (https://aws.amazon.com/bedrock/agentcore/pricing/, sin fecha): **$0.50 por 1.000 *orchestration tasks*** (1 por evaluador por job) + para built-in **$0.20 por 1M tokens de entrada y $1.00 por 1M de salida** del "reasoning model". Custom (LLM o Lambda): solo la orquestación; el modelo se paga aparte. Online, on-demand y batch **al mismo precio**. Evaluaciones fallidas o reintentadas no se cobran.
- **Dataset evaluation y dataset generation (public preview)**: un job gestionado corre un dataset publicado contra un endpoint de Runtime; escenarios fijos y dinámicos; generación de escenarios desde trazas (RN nov-2026).
- **Insights** (`Builtin.FailureAnalysis`): agrupa fallos del tráfico en vivo con causa raíz y fix sugerido; requiere habilitar el *Agent Insight Store* por región (RN nov-2026). Insights y Recommendations: sin costo propio.
- **Cost visibility en Observability (Preview)**, 1-dic-2026: costo estimado en dólares por sesión, traza y span, desglosado en inferencia, cómputo, memoria, gateway y tools; alarmas de CloudWatch por umbral. Regiones: Oregon, N. Virginia, Ohio.
- **Amazon CloudWatch Omni** (1-dic-2026, `WN/2026/12/cloudwatch-omni-agent-observability-v2/`): *agent experiments* (gate en CI contra datasets), *agent cost* (preview) y SLOs.

### 1.8 AWS Agent Registry

- **Fleet view, GA** (1-dic-2026, `WN/2026/12/aws-agent-registry-fleet-view-governance/`): una vista de todos los agentes de la organización. Auto-detección ahora cubre AgentCore Runtime, AgentCore Gateway, **Amazon EKS** (label `agent-registry.amazonaws.com/workload-type` = `AGENT` | `MCP`), **AWS Quick Agents** y **Agent Spaces de AWS DevOps/Ops Agent**. "Shadow agents" en EKS vía AWS Continuum (preview).
- **Cuarentena**: APIs `QuarantineRegisteredWorkload` / `UnquarantineRegisteredWorkload`; Runtime niega invocaciones nuevas y corta sesiones vivas.
- **Registro con alcance de cuenta** (sin AWS Organizations), **entitlement-based discovery (Preview)**, **fleet cost and usage (Preview)**, integración con IAM for agents (Preview, `workloadIdentityTemplateArn`).
- **Skill packages** (.zip con `SKILL.md` según https://agentskills.io/specification) y sync desde S3 o GitHub (19-nov-2026); `searchType` `KEYWORD` | `SEMANTIC` | `HYBRID` (default) y paginación (19-nov-2026); naming y descubrimiento público anclado a dominio verificado (20-nov-2026); registro de bots WebBotAuth con AWS WAF (20-nov-2026).

### 1.9 Payments

- **Agentic commerce** (29-nov-2026, `WN/2026/11/agentcore-payments-agentic-e-commerce/`): el agente de compras del comercio cobra dentro de la conversación con **Stripe, PayPal y Amazon Pay**. Payment intents (`INSTANT`, `FUTURE`, y `SETUP` con Stripe), `USD` o `EUR`, widget de aprobación del comprador (`@aws/buyer-approval-sdk-agentcore-payments`). Regiones: N. Virginia, Ohio, Oregon, Irlanda, París. **Sin cargo adicional** de AgentCore por estas APIs (página de precios).
- **AWS Marketplace + agentic payments** (19-nov-2026, `WN/2026/11/marketplace-agentic-payments-agentcore/`): los agentes compran por petición productos de Marketplace sobre x402 pagando con **AWS Billing** (sin wallet); SDK de vendedores: https://github.com/aws/fiat-extension-for-x402.
- Estado: la página `AC/payments.html` y la fila "Payments" del overview **ya no dicen "preview"**, pero no hay entrada de release notes ni What's New que diga "generally available" (ver "A confirmar"). Payments (micropagos) hoy está en 12 regiones.

### 1.10 AgentCore CLI y SDK (versiones al 20-dic-2026)

| Paquete | 15-nov | Hoy | Fuente |
|---|---|---|---|
| `@aws/agentcore` (npm) | 1.0.3 | **1.7.0** (10-dic-2026) | https://registry.npmjs.org/@aws/agentcore |
| `@aws/agentcore-cdk` (npm) | 1.0.3 | **1.7.0** (10-dic-2026) | registry.npmjs.org |
| `bedrock-agentcore` (PyPI) | 1.26.0 | **1.30.0** (1-dic-2026) | https://pypi.org/pypi/bedrock-agentcore/json |
| `bedrock-agentcore` (npm, TS) | 0.4.7 | **0.6.0** (1-dic-2026) | registry.npmjs.org |
| `boto3` | 1.44.3 | 1.45.5 (18-dic-2026) | PyPI |

- Quickstart del CLI (`AC/agentcore-get-started-cli.html`): mismos requisitos (Node.js 20.12+, Python 3.10+, uv) y mismo flujo `create → dev → build → deploy → status → invoke`. Novedades: plantillas con proveedor de modelo elegible en el asistente (Python Strands, contenedor, **A2A Python Strands**, **AG-UI Python Strands**, **TypeScript Strands**); frameworks nombrados para código: Strands, LangChain, Vercel AI SDK; plantilla Box `agent-python-strands-box-container`; alcance reducido en regiones de China (sin harness, Memory ni connectors). El árbol generado ahora incluye `app/agent/parse.py`, `README.md` y `.gitignore`.
- Changelog detallado de las versiones 1.1–1.7 del CLI: no leído (el `CHANGELOG.md` de `aws/agentcore-cli` en `main` solo llega a 0.31.2).

### 1.11 Regiones (tabla `AC/agentcore-regions.html`, hoy 24 columnas)

- Columnas nuevas: **China (Beijing)** y **China (Ningxia)**: Runtime V2 (ARM64 y x86_64), Gateway, Identity, Built-in Tools, Observability. Sin V1, harness, Memory, Policy ni Evaluations.
- La tabla separa ahora "Runtime microVMs V1", "V2 (ARM64)", "V2 (x86_64)" e "Instances", y añade "AgentCore payments for agentic e-commerce".
- São Paulo (`sa-east-1`): harness, Runtime V1, V2 ARM64 y x86_64, Memory, Gateway, Identity, Policy, Evaluations, Optimization. No: Instances, Payments, Registry, Web Search.

---

## 2. Amazon Bedrock

### 2.1 Modelo nuevo de Amazon: Ergo

- **Amazon Ergo-1.0**, GA el **1-dic-2026** (`WN/2026/11/amazon-ergo-open-weight-foundation-model-amazon-bedrock/`; model card `BR/model-card-amazon-ergo-1-0.html`). Modelo **open-weight** para ingeniería de software y flujos agénticos; mixture-of-experts, 1,1 billones (1.1T) de parámetros totales, 55B activos por token; pesos en Hugging Face (`Amazon-FMR/Ergo`).
- Ids: base `amazon.ergo-1.0`; perfiles **`us.amazon.ergo-1.0`** y **`global.amazon.ergo-1.0`**. Solo `bedrock-runtime`; **sin in-region**. APIs: Responses, Chat Completions, Converse, InvokeModel.
- Contexto 1M, salida 128K (131.072). Razona siempre a esfuerzo fijo (`none` devuelve 400). Knowledge cutoff: junio 2026.
- Precio por 1M tokens (model card): **Global $1.00 / $3.00**, cache read $0.03, cache write (TTL 30 min) $1.25; **US $1.10 / $3.30**. Standard, Flex y Batch al mismo precio. Más de 400 tokens de salida por segundo. "Turbo mode" (2.200 tokens/s) en limited preview.
- Prompt caching: mínimo 1.024 tokens, 4 checkpoints, TTL 30 minutos, solo en `system` y `tools` (`BR/prompt-caching.html`).
- Compatible con Claude Code (vía proxy LiteLLM), Codex, Kiro y OpenCode. Blog: https://aws.amazon.com/blogs/aws/aws-builds-for-more-ambitious-agents/ (1-dic-2026).
- **Amazon Nova**: sin modelos nuevos. La lista de model cards de Amazon sigue siendo Nova 2 Lite, Nova 2 Sonic, Nova 2.5 Sonic, Nova Lite, Nova Micro, Nova Pro, embeddings, Canvas, Reel (`BR/model-cards-amazon.html`).

### 2.2 Anthropic Claude

- **Sin versiones nuevas** después de Fable 5.2 / Mythos 5.2 (9-nov-2026). `BR/model-cards-anthropic.html`.
- **In-region ampliado**: Sonnet 5.5 y Haiku 5.5 con id base en **Londres** (`eu-west-2`) desde el 14-dic-2026 (`WN/2026/12/bedrock-claude-55-uk-london/`); Opus 5.5 con id base en **Seúl** (`ap-northeast-2`) desde el 18-dic-2026 (`WN/2026/12/bedrock-claude-opus-5-5-seoul/`). Model card de Opus 5.5: "available only in `eu-west-2` (London) and `ap-northeast-2` (Seoul)".
- **Perfiles geo nuevos**: `jp.anthropic.claude-sonnet-5-5` (7-dic-2026, Tokio/Osaka); `in.anthropic.claude-haiku-5-5` (15-dic-2026, Mumbai/Hyderabad).
- Perfiles hoy según model cards: Opus 5.5 `us.`, `eu.`, `au.`, `jp.`, `global.` · Sonnet 5.5 `us.`, `ca.`, `eu.`, `au.`, `jp.`, `global.` · Haiku 5.5 `us.`, `ca.`, `eu.`, `au.`, `jp.`, `in.`, `global.` · Fable 5.2 `us.`, `global.` (solo `bedrock-runtime`).
- **Claude Managed Agents for Amazon Bedrock (Preview)**, 1-dic-2026 (`WN/2026/12/claude-managed-agents-amazon-bedrock-preview/`; blog 11-dic-2026: https://aws.amazon.com/blogs/machine-learning/introducing-claude-managed-agents-for-amazon-bedrock-preview/). El harness de agentes de Anthropic como servicio gestionado operado por AWS: AWS corre el loop y guarda sesiones y *memory stores*; las tools corren en tu cuenta (tool runner); la API sigue la Claude API firmada con credenciales AWS; el rol IAM del agente debe llevar el tag `ManagedAgentsExecutionRole=enabled`; tools built-in, custom y **MCP a través de AgentCore Gateway**. 14 regiones; sin cargo adicional (pagas modelos y recursos). Doc: `BR/claude-managed-agents-bedrock.html`.
- Existe además el preview **Amazon Bedrock Managed Agents for OpenAI** (harness de Codex): https://aws.amazon.com/bedrock/managed-agents-openai/ (fecha de inicio no verificada).

### 2.3 OpenAI y otros

- **GPT-6.2 Astra y GPT-6.2 Sol**, GA 17-nov-2026 (`WN/2026/11/openai-gpt-6-2-astra-sol-amazon-bedrock/`). Sol: `openai.gpt-6.2-sol`, perfiles `us.openai.gpt-6.2-sol` / `global.openai.gpt-6.2-sol`, contexto 1.050.000 / salida 128.000; precio Standard por 1M tokens con contexto ≤ 272K (model card `BR/model-card-openai-gpt-6-2-sol.html`): Global $2.00 input / $10.00 output (cache read $0.10), Geo e In-Region $2.20 / $11.00; sobre 272K de input: Global $4.00 / $15.00.
- **GPT-6.3 Astra**, GA 11-dic-2026 (`WN/2026/12/openai-gpt-6-3-astra-on-amazon-bedrock/`): `openai.gpt-6.3-astra`, `us.` y `global.`; contexto 1.050.000 / salida 130.000; Standard ≤ 272K: Global $8.00 / $40.00, Geo $8.80 / $44.00; sobre 272K: Global $16.00 / $60.00 (`BR/model-card-openai-gpt-6-3-astra.html`).
- **Daybreak Red: GPT-6 Cyber** y **Daybreak Blue: GPT-6 Sol / Luna** (1-dic-2026), acceso restringido a clientes aprobados; *Private Safety Processing* en preview.
- **Web Search on Amazon Bedrock** (tool del lado servidor) ahora también en `bedrock-runtime` para modelos GPT (7-dic-2026); idiomas: inglés, **español**, francés, alemán, italiano, japonés.
- **GLM 5.4** de Z.ai (4-dic-2026), 1M de contexto / 128K de salida.
- La lista de proveedores de `BR/model-cards.html` incluye además MiniMax, Moonshot AI (Kimi K3.1 Pro), NVIDIA, Qwen, Writer, TwelveLabs, Luma, Stability, Cohere, AI21.

### 2.4 Plataforma

- **Amazon Bedrock Gateway (gated preview)**, 1-dic-2026 (`WN/2026/12/amazon-bedrock-gateway-smart-routing-gated-preview/`): capa gestionada de gobierno de inferencia. Conecta el IdP (Okta, Entra ID) o IAM; controla qué usuarios/grupos usan qué modelos; **límites en dólares** diarios, semanales o mensuales; modelos de fallback; cada petición queda en S3 con llamador, modelo y costo. Enruta a Bedrock y a proveedores externos. **No confundir con AgentCore Gateway** (tools/MCP).
- **Smart routing (gated preview)**: enruta cada petición al modelo adecuado dentro de una familia (Anthropic, OpenAI); "40 to 50% lower inference cost"; modo *shadow*.
- **Stateful guardrails en Bedrock Guardrails (gated preview)**, 29-nov-2026 (`WN/2026/11/bedrock-guardrails-stateful-guardrails-preview/`): evalúa cada petición con el system prompt y el historial de la sesión. API **`InvokeGuardrailChecks`** con dos checks: *Stateful Prompt attack* (detecta ataques repartidos en turnos **u ocultos en resultados de tools**) y *security threat* (revisa prompts y **tool calls** antes de ejecutarse). Solo clientes en allowlist, N. Virginia y Oregon.
- **AWS WAF AI Security** (GA 23-nov-2026): descubre y protege endpoints LLM, MCP y A2A detrás de API Gateway, ALB y CloudFront; usa Bedrock Guardrails para inspección de contenido.
- **Nueva consola de Bedrock** (7-dic-2026): catálogo de modelos, Workbench, dashboard. URL `https://us-east-1.console.aws.amazon.com/bedrock-runtime/`.
- **AWS AI Factories** ofrece modelos de Anthropic y OpenAI on-premises vía Bedrock (2-dic-2026).
- Bedrock Agents Classic: **sin cambio** (mantenimiento; cerrado a clientes nuevos desde 30-jul-2026). `BR/agents-classic-maintenance-mode.html`.

---

## 3. Strands Agents

### 3.1 Versiones (20-dic-2026)

| Paquete | 15-nov | Hoy | Fuente |
|---|---|---|---|
| `strands-agents` (PyPI) | 1.65.0 | **1.70.0** (15-dic-2026) | https://pypi.org/pypi/strands-agents/json |
| `@strands-agents/sdk` (npm) | 1.25.0 | **1.29.0** (15-dic-2026) | https://registry.npmjs.org/@strands-agents/sdk |
| `strands-harness` / `@strands-agents/harness` | 0.4.0 | **0.8.0** (15-dic-2026), sigue pre-1.0 | PyPI / npm |
| `@strands-agents/cli` | 0.3.0 | **0.7.1** (16-dic-2026) | npm |
| `strands-agents-evals` | 1.9.0 | **1.14.0** (16-dic-2026) | PyPI |
| `strands-agents-tools` | 0.9.0 | 0.9.0 (sin cambio) | PyPI |
| `strands` / `strands-harness` (crates.io, Rust) | — | **0.1.0** (1-dic-2026), developer preview | https://strandsagents.com/changelog/ |

Releases intermedios de Python: 1.66.0 (23-nov), 1.67.0 (25-nov), 1.68.0 (27-nov), 1.69.0 (3-dic).

### 3.2 Cambios que tocan lo que enseña el sitio (changelog: https://strandsagents.com/changelog/)

- **Conversation managers deprecados (1.70.0)**: "Conversation managers, the `conversation_manager` parameter, and `ContextOffloader` are deprecated and are removed in v2.0.0. Migrate to `context_manager`". Pasar uno a `conversation_manager` lanza `DeprecationWarning`. Equivalencias: `SummarizingConversationManager(...)` → `Offload.summarize("*").when(context_utilization=0.85, preserve_recent=4)`; `SlidingWindowConversationManager(...)` → sin equivalente exacto (`Offload.drop` / `Offload.truncate`); `NullConversationManager()` → `context_manager=False`. Fuente: https://strandsagents.com/docs/user-guide/sdk/context-management/
- **`context_manager` ya no es experimental (1.67.0)**: import `from strands.context_manager import …` (antes `strands.experimental.context_manager`); el *stash* se renombró a **archive** (`{"storage": LocalFileStorage("./artifacts/")}`, `S3Storage("my-bucket", prefix="agent-archive/")`). `Agent(context_manager="auto")` no cambia. Solo la estrategia "Agentic" sigue marcada experimental. La tool `retrieve_context` se mantiene.
- **Session managers basados en repositorio deprecados (1.70.0)**: "`RepositorySessionManager`, `FileSessionManager`, and `S3SessionManager` remain supported in v1 but will be removed in v2.0.0. Use `SnapshotSessionManager` for new sessions". `SnapshotSessionManager` no lee el formato antiguo (hay guía de migración). Sin storage usa `LocalFileStorage("./.strands/")` y session id `default-session`. Fuente: https://strandsagents.com/docs/user-guide/sdk/agents/session-management/
- **`BeforeModelCallEvent` es interrumpible** (1.70.0); `agent.is_invoking`; límites a nivel de petición en Graph y Swarm; `RootModel` como structured output; estrategias de backoff con jitter; `request_metadata` en Bedrock para atribución de costo; `OTEL_SDK_DISABLED`.
- 1.69.0: info del modelo `amazon.ergo-1.0`. 1.68.0: handler de autorización **Dogwood** (interventions). 1.67.0: plugin de estimación de costo por modelo. 1.66.0: `auto_reconnect` en `MCPClient`, carga dinámica de tools, plugin `todos` vendido en el SDK, `SageMakerDecisionModel`.
- Strands harness 0.5.0 (23-nov): default **Claude Opus 5.5** en Bedrock ("Bedrock is the default, using Claude Opus 5.5 in the region your AWS configuration selects"); `web_search` servido por AgentCore `InvokeWebSearch`.
- **Sin cambio**: `Agent()` sigue usando "Claude Sonnet 4.6 in the `us-west-2` region"; quickstart con `from strands.vended_tools import file_editor`; stop reasons (`end_turn`, `cancelled`, `limit_turns`, `limit_total_tokens`, `limit_output_tokens`, `limit_structured_output_attempts`, `guardrail_intervened`…); Python 3.10+.

### 3.3 Productos nuevos de la familia Strands

- **SDK y harness para Rust** (developer preview, anuncio 30-nov-2026: https://strandsagents.com/blog/strands-agents-rust-harness-sdk/). El sitio describe Strands como toolkit "in Python, TypeScript, and Rust".
- **Strands Stash** (1-dic-2026, https://strandsagents.com/blog/introducing-strands-stash/): workspace open source en filesystem para el contexto del agente; los resultados largos de tools se guardan como archivos y el modelo ve un preview con la ruta.
- **Strands Box** (preview; macOS Apple silicon 15+, Linux ARM64 y x86-64): sandbox open source con políticas Dogwood; Box v0.4.1 (10-dic-2026); soporte nativo de Claude Code, Codex y Kiro CLI (23-nov-2026). https://strandsagents.com/box/
- **Strands Decider v2** (23-nov-2026): modelos de decisión que devuelven respuestas tipadas con probabilidad, sin generar texto. **Strands Shell** v0.7.3 (14-dic-2026). **Strands Factory** (30-nov-2026). Harness optimization en Strands Evals (30-nov-2026).

---

## 4. Otras piezas

- **Kiro**: GA el **17-nov-2025** (https://kiro.dev/blog/general-availability/, `datePublished` 2025-11-17). Versiones hoy (https://kiro.dev/changelog/): CLI **3.13.0** (18-dic-2026), Kiro Crew **0.16.0** (17-dic-2026), IDE **1.7.54** (17-dic-2026; retira Tab Autocomplete). En re:Invent: **Kiro Crew compartido** (memoria, skills y calendarios compartidos por equipo; estado no indicado en la página de aboutamazon). Amazon Ergo disponible en Kiro. Estado de GA del "Kiro autonomous agent": no confirmado.
- **AWS Quick**: nombre confirmado en What's New ("AWS Quick"). Novedades: integración con Kiro y **licencia compartida** (30-nov-2026; cada asiento Kiro de $20/mes aporta 500 créditos al pool; preview con registro, N. Virginia y Frankfurt); **Quick Docs (Preview)** (29-nov); plugins que empaquetan agentes, skills, connectors y flows (21-nov); Flows por chat (20-nov); enterprise guardrails (preview, 20-nov); soluciones por industria (preview); "talk with AWS Quick" (preview, 9-dic); consume contexto de **AWS Context** (1-dic). **Disponible en São Paulo** (10-dic-2026), Mumbai y París. Componentes con nombre vistos: Quick Docs, Flows, Quick Agents, Quick Assist.
- **AWS Context**, GA 1-dic-2026: grafos de contexto sobre Aurora, RDS, DynamoDB, Athena, Redshift y S3 Tables, expuestos a agentes por tools MCP. N. Virginia, Oregon, Irlanda.
- **Frontier agents — renombres**: **AWS DevOps Agent → AWS Ops Agent** ("AWS Ops Agent (formerly AWS DevOps Agent)", 2-dic-2026): añade *constellations*, mitigation plans, análisis de riesgo de cambios (GA), networking (preview) y FinOps (preview; ex AWS FinOps Agent). **AWS Security Agent → AWS Continuum for penetration testing** (pentest continuo y threat modeling GA, 1-dic-2026). **AWS Continuum** suma "for agents", "for threats" y web app (gated preview) y "for software supply chain" (preview).
- **AWS Marketplace**: "agent mode" ampliado para evaluar, comprar y desplegar (19-nov-2026); pagos agénticos con AgentCore (sección 1.9); connector de Gateway (1.3).
- **AWS MCP Server / AWS Agent Toolkit**: creación de cuenta AWS desde el coding agent (`aws signup`, `aws login`), 17-nov-2026 (`WN/2026/11/agentic-account-creation/`).
- **NeptuneMemory** (10-dic-2026): servidor MCP open source de memoria en grafo sobre Neptune Analytics. **Amazon WorkSpaces** para agentes (computer use vía MCP; preview 29-nov).
- **Amazon Nova Act**: sin anuncios en el periodo. Sigue solo en US East (N. Virginia). Precio en https://aws.amazon.com/nova/pricing/: **$4.75 por agent hour**.
- **Amazon Q Developer**: sin anuncios nuevos en el feed del periodo.
- Región nueva de AWS en **Chile** anunciada el 14-dic-2026 (inversión de más de 4.000 millones de dólares; aboutamazon). Disponibilidad de AgentCore/Bedrock allí: no verificada.

---

## A confirmar

Estado de la lista "A confirmar" de `aws-2026-11.md`:

| Ítem de noviembre | Estado hoy |
|---|---|
| Días exactos de Policy GA y Evaluations GA | Sigue sin confirmar (no reabierto). |
| Fecha exacta de harness GA | Sigue igual (release notes "July 2026"). |
| Estado GA de AgentCore Payments | **Parcial**: la doc ya no dice "preview" y hay lanzamiento de agentic commerce (29-nov-2026), pero ninguna página dice "generally available". |
| Fecha de GA de Kiro | **Confirmado: 17-nov-2025** (kiro.dev). Relación formal con AgentCore: sigue sin documento. |
| Model cards de Nova 2 Pro / Omni / Premier | **Siguen sin model card** en `model-cards-amazon`. No afirmar ids. |
| Perfiles geo de Claude Opus 5.5 | **Confirmado**: `us.`, `eu.`, `au.`, `jp.` + `global.`. |
| Filas sin `_global` = geo/in-region | **Confirmado indirectamente**: las model cards rotulan "Geo CRIS" / "In-Region" con +10 % sobre "Global CRIS" (Ergo, GPT-6.x). |
| Precios de Claude en la página pública | No reverificado. |
| Fable 5.2 sin aprobación | **Confirmado**: "Generally Available" en prompt caching; la card describe clasificadores de seguridad, no gating. Mythos sigue gated. |
| Tarifa de Runtime Instances y precio de Nova Act | Nova Act **confirmado: $4.75 por agent hour**. Instances: no anotado. |
| Días de preview/GA de AgentCore y GA de Nova Act | No reabiertos. |
| Retención mínima de eventos de Memory | Tabla de cuotas: mínimo **7** días. Máximo: la tabla aún dice 365, el What's New del 17-nov dice 10 años (inconsistencia de la doc). |
| Etiquetas del menú lateral de la consola | No reverificado. |
| Vector stores de Customer-managed KB | No reverificado. |
| Comandos del starter toolkit antiguo | No reverificado. |
| API de Strands harness | **Confirmado**: `from strands_harness import create_harness`; `agent = create_harness()`; `create_harness(model="anthropic/claude-sonnet-5")`; CLI `npm install -g @strands-agents/cli`, comando `strands`. Sigue pre-1.0 (0.8.0). |
| Workflow en Strands | No reverificado. |
| `SummarizingConversationManager` | Ahora **deprecado** (ver 3.2). |
| Lista de los 13 evaluadores built-in | Sigue incompleta. |
| Sintaxis TTL 1 h en `cachePoint` | **Confirmado**: `"cachePoint": {"type": "default", "ttl": "1h"}` (`BR/prompt-caching.html`). |
| Componentes con nombre de AWS Quick | Parcial: Quick Docs, Flows, Quick Agents, Quick Assist vistos en What's New. |

Nuevos pendientes:

- **Precio de Evaluations**: la página de precios muestra el esquema nuevo, pero el AWS Price List (publicado 30-nov-2026) todavía lista `BuiltIn-Input` $2.40 y `BuiltIn-Output` $12.00. Usar la página de precios y citar fecha.
- Fecha exacta del cambio de default a V2 (release notes: "December 2026", sin día) y cuántas regiones suma V2 hoy.
- Si el CLI (`agentcore create --template agent-python-strands`) escribe `platformVersion` explícito o hereda el default V2 del servicio: de eso depende el precio que ve quien sigue la lección de despliegue.
- Días de los keynotes de re:Invent y fechas 30-nov/4-dic en página de AWS.
- Estado (preview/GA) de Kiro Crew compartido y del Kiro autonomous agent.
- Changelog del AgentCore CLI 1.1–1.7 (comandos nuevos o renombrados).
- Disponibilidad y precio de Ergo "Turbo mode".
- `awslabs/mcp` (AgentCore MCP Server): no revisado en este delta.

## Sin cambios

Comprobado hoy y sin diferencias respecto de noviembre:

- Lista de modelos Claude en Bedrock (último: Fable 5.2 / Mythos 5.2, 9-nov-2026); contexto 1M / salida 128K; prompt caching de Claude 5.x (512 tokens, 4 checkpoints, 5 min o 1 h).
- Familia Nova (sin modelos nuevos); Bedrock Agents Classic en mantenimiento.
- `bedrock-mantle` sigue sin Guardrails ni cross-Region inference (`BR/endpoints.html`).
- El filtro Prompt Attack clásico sigue sin evaluar tool results ni definiciones de tools (`BR/guardrails-prompt-attack.html`); lo nuevo es el preview cerrado de stateful guardrails.
- Default de `Agent()` en Strands: Claude Sonnet 4.6 en `us-west-2`. Quickstart Python sin cambios.
- Defaults del harness de AgentCore (`global.anthropic.claude-opus-5` del servicio; `global.anthropic.claude-sonnet-5-5` del CLI).
- Flujo y requisitos del AgentCore CLI; `agentcore create --name X` sin `--template` sigue creando un harness; nota del `bedrock-agentcore-starter-toolkit` en Windows.
- Límites de Runtime: idle 15 min, vida máxima 8 h (Instances 14 días), payload 100 MB, 2 vCPU / 8 GB por defecto y hasta 8 / 32 con resource configurations, env vars 4 KB, 5.000 / 2.500 sesiones activas, data plane 1.000 TPS, imagen 2 GB (V1) / 10 GB (V2).
- Gateway: 100 targets por gateway, 1.000 tools por target, payload 6 MB; $0.005 por 1.000 invocaciones.
- Precios de Runtime V1 y V2 ARM, Browser, Code Interpreter, Memory, Gateway, Policy, Web Search por consulta ($7.00 por 1.000 tras el tramo gratis).
- Crédito "up to $200 in Free Tier credits" en la página de precios.
- Nova Act: solo US East (N. Virginia). Web Answer: solo us-east-1.
- `strands-agents-tools` 0.9.0.

## Afirmaciones del sitio que quedaron desactualizadas

Cita = texto de `aws-2026-11.md`. Lección = archivo de `src/tracks/aws` donde aparece.

1. **Default de platform version.** "`platformVersion="V2"`, # opcional; default V1" y, en la lección, "V1 es la que se usa por defecto". Hoy: los runtimes nuevos usan **V2** por defecto (salvo GovCloud). → `desplegar/index.tsx:242` y `:280`, `desplegar/ConsoleLab.tsx:60` y `:83` (muestra "V1"), `desplegar/CostLab.tsx:9` (plan inicial `v1`), `desplegar/data.ts:356`.
2. **Solo ARM64.** "Contenedor: host `0.0.0.0`, plataforma **ARM64**" y gotcha 20 "Contenedor x86: Runtime exige ARM64". Hoy: ARM64 es el default; **x86_64 se puede elegir en V2** con `cpuConfigurations` (inmutable). → `desplegar/index.tsx:49` ("una imagen x86 no arranca") y `:261`, `desplegar/WrapLab.tsx:60`.
3. **Precio de Evaluations.** "built-in $2.40 / $12.00 por 1M de tokens input/output (batch $1.80 / $9.00); custom $1.50 por 1.000 evaluaciones". Hoy: $0.50 por 1.000 orchestration tasks + $0.20 / $1.00 por 1M tokens; batch al mismo precio. → `gobernar/index.tsx:175`.
4. **Versiones.** "Python **1.65.0** … TS **1.25.0**", "`strands-harness` **0.4.0** … CLI 0.3.0", "`strands-agents-evals` **1.9.0**", "AgentCore CLI actual **1.0.3**", "`bedrock-agentcore` (**1.26.0**)". Hoy: 1.70.0 / 1.29.0 / 0.8.0 y CLI 0.7.1 / 1.14.0 / 1.7.0 / 1.30.0. → `mapa/data.ts:58`, `:73`, `:84`, `:272`, `:792`; `primer-agente/data.ts:407`, `primer-agente/index.tsx:232`; `desplegar/data.ts:84`, `:167`, `:222`, `desplegar/index.tsx:57`.
5. **Conversation managers.** "`SlidingWindowConversationManager` y `SummarizingConversationManager` siguen vigentes". Hoy: **deprecados**, se eliminan en v2.0.0; usar `context_manager`. → `herramientas-memoria/data.tsx:544` y `:552` (código de ejemplo), `herramientas-memoria/index.tsx:212` y `:215`.
6. **`context_manager` experimental y "stash".** "API nueva y experimental … guarda el contenido original en un *stash*". Hoy: salió de experimental (1.67.0) y el stash se llama **archive**. → `herramientas-memoria/index.tsx:222-223` (Callout "Experimental: context_manager").
7. **`FileSessionManager` / `S3SessionManager`.** "siguen soportados como 'compatibility path'". Hoy: **deprecados**, se eliminan en v2.0.0. → sin coincidencias en las lecciones (solo en la hoja de hechos); revisar si se añaden.
8. **Retención de Memory.** "Retención de eventos hasta 365 días". Hoy: hasta **10 años**. → `herramientas-memoria/data.tsx:518`.
9. **Claude in-region.** "Excepción: Opus 5.5 admite el id base solo en `eu-west-2` (Londres)" y "La lista completa de perfiles geo … a confirmar". Hoy: Opus 5.5 in-region en Londres **y Seúl**; Sonnet 5.5 y Haiku 5.5 in-region en Londres; perfiles confirmados (Opus 5.5 `us.`, `eu.`, `au.`, `jp.`; Sonnet 5.5 suma `ca.` y `jp.`; Haiku 5.5 suma `in.`). → `mapa/data.ts:326`, `primer-agente/data.ts:383`.
10. **Web Search.** "Web Search $7.00 por 1.000 consultas" / "de lo más caro del catálogo para pruebas" y "Web Search Tool: N. Virginia, Ohio, Oregon, Irlanda, Sídney, Tokio, GovCloud". Hoy: **5.000 consultas gratis al mes**; Web Search Tool también en Frankfurt y Singapur. → `mapa/data.ts:250` y `:252`.
11. **Payments.** "Preview may-2026 (estado GA: a confirmar)" y "Micropagos … x402 y MPP; wallets Coinbase CDP y Stripe (Privy)". Hoy: además **agentic commerce** con Stripe, PayPal y Amazon Pay, y compras en Marketplace con AWS Billing; la doc ya no lo rotula preview. → `mapa/data.ts:260-262` (status `preview`), `:783`, `:973`.
12. **Policy.** "Guardrails en políticas 2026" como último hito. Hoy: guardrails de **terceros** (GA), efectos sobre streaming, y AWS Greenlight (preview) que despliega políticas al Gateway. → `mapa/data.ts:170`, `gobernar/index.tsx:66`.
13. **Evaluations / Optimization.** "dataset (preview)" e "Insights en preview". Hoy: dataset evaluation y dataset generation en public preview con escenarios fijos y dinámicos; Insights documentado con `Builtin.FailureAnalysis` en online evals. → `mapa/data.ts:194`, `:205`.
14. **Strands "Python y TypeScript".** "SDK open source, *model-driven*, Python y TypeScript". Hoy: también **Rust** (developer preview 0.1.0); AgentCore SDK también en Rust. → `mapa/data.ts:61`, `primer-agente/index.tsx:177`.
15. **Regiones.** "(…/agentcore-regions.html, 22 columnas)" y "V2 … disponible en 19 regiones". Hoy: 24 columnas (China Beijing y Ningxia); V2 ARM64 en todas salvo N. California, Hyderabad y GovCloud. → `desplegar/index.tsx:149-152` (el texto sobre São Paulo sigue siendo correcto).
16. **Identity.** "Las identidades de agente son **workload identities**" como único modelo. Hoy existe además *agent and workload identity* de IAM for agents (preview): con un workload identity template, AgentCore no crea la workload identity de AgentCore Identity. → `gobernar/data.ts:314` y `:364`, `gobernar/index.tsx:42` y `:203` (sigue válido; falta la mención).
17. **Familia de modelos de Amazon.** "Amazon (Nova)" como única familia propia y "Router barato … Nova Micro / Nova Lite". Hoy: **Amazon Ergo-1.0** ($1 / $3, open-weight) es el modelo de Amazon orientado a agentes. → `mapa/data.ts:300`, tabla de modelos en `mapa/data.ts:676+`, `primer-agente/ModelLab.tsx`.
18. **OpenAI en Bedrock.** Referencia `openai.gpt-6-sol` / `gpt-6-luna`. Hoy: GPT-6.2 Astra/Sol (17-nov) y GPT-6.3 Astra (11-dic). → solo hoja de hechos; `mapa/data.ts:300` lo nombra de forma genérica.
19. **Kiro.** "Disponible (fecha de GA: a confirmar)". Hoy: GA 17-nov-2025. → `mapa/data.ts:405-415`, `:782`, `:823`.
20. **Interrupts en Strands.** "Interrumpibles: `BeforeToolCallEvent` … y `BeforeToolsEvent`". Hoy: también `BeforeModelCallEvent` (1.70.0). → `primer-agente/data.ts:271`, `:290`, `:308`.
21. **Línea de tiempo.** Termina en "nov-2026". Faltan: Ergo GA, V2 por defecto, x86, Strands Box en Runtime, Claude Managed Agents (preview), Bedrock Gateway (gated preview), IAM for agents (preview), Greenlight (preview), agentic commerce, guardrails de terceros, Strands 1.70.0 y SDK Rust. → `mapa/data.ts:773-793`.
22. **Equivalencias con Google.** "(sin equivalente verificado) AgentCore Payments (x402 / MPP)" y fila "Managed Agents API … AgentCore harness". Hoy conviene nombrar Claude Managed Agents for Amazon Bedrock (preview) y el alcance nuevo de Payments. → `mapa/data.ts:940-973`.
