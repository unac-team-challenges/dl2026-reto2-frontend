# 09 · Decisiones del humano y mediciones pendientes

> Actualizado el 4 dic con las respuestas del humano. "Tomada" significa que el humano la dijo; lo demás sigue abierto.

## Decisiones

| # | Pregunta | Estado | Qué se decidió o se recomienda |
|---|---|---|---|
| D1 | ¿Qué stack? | **Tomada** | React 19 + three.js (o algo parecido), con Vite y TypeScript ([`05-stack.md`](05-stack.md)) |
| D2 | ¿Dónde entra Rust? | **Tomada (4 dic, noche); reemplazada el 5 dic por N7** | Un núcleo en Rust compartido por web (WASM), escritorio, terminal y MCP. Se justifica por tener las mismas cifras en todas partes, no por velocidad ([`11-tres-versiones.md`](11-tres-versiones.md)) |
| D3 | ¿Escritorio? | **Tomada** | Web en Vercel más una versión descargable para Linux y Windows: Tauri 2 y un binario de terminal con servidor MCP para personas y agentes ([`11`](11-tres-versiones.md)) |
| D4 | ¿Por perfil o por cliente? | **Tomada: por cliente** | "Llamar primero a estos clientes". Si la organización no libera octubre: backtest real en agosto (local) y clientes sintéticos en lo público ([`12-caso-real.md`](12-caso-real.md)) |
| D5 | ¿Qué datos se publican? | **Se decide después** | Mientras tanto, solo local. Base del caso: octubre de 2025, con el 8.º retiro de AFP y las multas de Indecopi ([`12`](12-caso-real.md)) |
| D6 | ¿IA? | **Tomada** | IA local ligera solo en la versión descargable (recomendado: Qwen3 0.6B con llama.cpp y candado de cifras). La web, sin IA |
| D7 | ¿Capturas del MVP en el pitch? | **Tomada, ampliada** | Sí, más una apertura con una llamada simulada al celular. Plan en [`../pitch/README.md`](../pitch/README.md) |
| D8 | ¿Qué tasas muestra el MVP? | **Tomada (4 dic, noche)** | Por defecto `envio-06`, el centro del modelo (forma 019, nivel 0.200, γ 1.00). **Lo probado en git:** el 06 existe como «el centro del modelo» desde el 3 dic, 21:15 (tag `envio-06`, commit `892ac37`, `envios/registro.md`). **Lo que no está probado:** que se haya elegido como valor por defecto antes del privado. Los commits que lo dejan por defecto (`8c35b23` y `f3b9d7e`) son del 4 dic, 23:58, **después** de las 19:00 en que se publicó el privado; no hay ningún registro anterior. Por eso no se dice «se fijó antes del privado»: se dice que el 06 es el centro desde el 3 dic y que la decisión de mostrarlo por defecto se documentó con el privado ya publicado. `envio-03`, `envio-05` y `envio-11` quedan como escenarios. Contrato en `mvp/exportar.py` (issue #46) |

## Decisiones nuevas (abiertas)

| # | Pregunta | Opciones | Recomendación |
|---|---|---|---|
| N1 | Nombre del producto y del comando | Lo elige el humano | Corto, en español y sin parecerse a una marca real |
| N2 | Modelo de IA local | Qwen3 0.6B · Qwen3 1.7B · FunctionGemma 270M | **Qwen3 0.6B**, medido en la laptop de la demo antes de fijarlo |
| N3 | Alcance si falta tiempo | Recortar en el orden de [`11`](11-tres-versiones.md) | Web y núcleo primero, luego CLI y MCP, luego Tauri, luego IA |
| N4 | ¿El caso usa el retiro de AFP? | Sí · Solo Indecopi | **Solo si el recuadro 8 del BCRP lo respalda.** Si no, el caso se queda con Indecopi y el resultado de Kaggle |
| N5 | ¿Cómo llega la web a Vercel? (anotada el 5 dic, para después) | Build en GitHub Actions que sube `dist/` ya armado · Rust y `wasm-pack` instalados en el build de Vercel · Seguir solo en local | **Depende de D5.** Hoy Vercel falla por tres motivos: `vite.config.ts` corta el build sin `D5_PUBLICAR=si`, `datos.json` no está en el repo (sale de `mvp/exportar.py` con los datos locales) y la imagen de Vercel no trae Rust para `wasm-pack`. Si D5 sale que sí, lo más simple es construir en Actions y subir el resultado ya armado |
| N6 | Descargables en GitHub Releases (anotada el 5 dic, para después) | `tauri-action` para escritorio y `cargo-dist` para la CLI y el MCP ([`08`](08-despliegue.md)) | Sin configurar. Va después de D5, porque los descargables también leen `datos.json` |
| N7 | ¿Se mantiene el núcleo en Rust? (5 dic) | Núcleo en Rust compartido (D2) · Núcleo en TypeScript en el frontend y servicio en Python (FastAPI) | **Aprobado el 5 dic: núcleo en TypeScript y servicio en Python.** Reemplaza a D2. Sin implementar. N5 y N6 se ajustan al implementar. Diseño: [backend#4](https://github.com/unac-team-challenges/dl2026-reto2-backend/pull/4), archivo `docs/superpowers/specs/2026-12-05-python-llm-local-design.md` |
| N8 | ¿Cómo es el chatbot de IA local? (5 dic) | Agente libre · Intenciones cerradas con orquestador · Híbrido | **Aprobado: intenciones cerradas con orquestador**, solo con los datos de `datos.json`; extiende el asistente de respuestas fijas del PR #4. CLI y MCP pasan a Python (FastMCP) como objetivos secundarios. Sin implementar. Diseño: [backend#4](https://github.com/unac-team-challenges/dl2026-reto2-backend/pull/4) |
| N9 | ¿Cómo llega la IA local al usuario? (5 dic) | Instalador todo en uno · App y servicio por separado · Intermedio | **MVP: app y servicio por separado** (`servicio/arrancar.sh`). **Después del MVP: instalador todo en uno.** Sin implementar |
| N10 | ¿Qué alcance se entrega? (5 dic) | Web, escritorio y terminal · Solo web | **Decidido por el humano el 5 dic: solo web.** Tauri queda en segundo plano y la CLI/MCP fuera por ahora. Anula D3 y D6 mientras tanto, y pone N3 en su primer escalón. Detalle: [`17`](17-comunicacion-con-el-servicio.md) |
| N11 | ¿Qué rutas ofrece el servicio? (5 dic) | Una ruta por consulta (`/plan`, `/perfiles`, `/escenarios`, `/historia`, `/evidencia`, `/chat`) · Solo `/salud` y `/chat` | **Decidido: el servicio solo ofrece `GET /api/v1/salud` y `POST /api/v1/chat`.** Plan, perfiles, escenarios, historia y evidencia los calcula `nucleo.ts` con `datos.json`; el servicio solo responde el chat. Si falla, la web cae a `respuestas.ts`. Contrato en `backend/servicio/openapi.json`. Detalle: [`17`](17-comunicacion-con-el-servicio.md) |

## Mediciones que faltan (antes de prometerlas)

| # | Qué medir | Cómo | Para qué |
|---|---|---|---|
| M1 | **Ganancia por cliente en agosto:** con el 25 % de los clientes ordenados por LightGBM, ¿qué % de los desembolsos se capta? (por perfil: 34.3 %) | Caché de la ficha 200 (pliegue sin agosto), como en la ficha 500 §363 | D4: es la prueba central de "llamar primero a estos clientes" |
| M2 | Fórmula de "clientes no molestados" | Por cada perfil no llamado: clientes × (1 − tasa), con prueba | KPI del MVP |
| M3 | Banda total de desembolsos de octubre | Sorteos del posterior (R08) × clientes | KPI con banda |
| M4 | ¿Las reglas permiten código hecho antes del sábado? | Rúbrica y bases del vie 4 dic | Alcance del viernes |
| M5 | Bundle, cuadros por segundo del 3D y RAM y velocidad de la IA local en la laptop de la demo | Primer build | Presupuesto de [`07`](07-buenas-practicas.md), N2 |
| M6 | ¿Liberan los datos de octubre después del cierre? | Preguntar en el canal de la organización | D4 |

## Lo que ya está decidido (fuera de este documento)

- El modelo se congeló y los finales marcados fueron 03 + 05 + 11 (R15, `registro.md`). Quedaron 12.º con 0.005530 en el privado ([R16](../investigacion/experimentos/R16-privado-vs-prediccion.md)). (El 3 dic, la terna propuesta era 03 + 04 + 05; el 4 dic, 14:42, 04 salió y entró 11.)
- No se suben datos de clientes a git (ficha 700, AGENTS.md).
