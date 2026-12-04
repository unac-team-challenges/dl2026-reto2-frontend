# 09 · Decisiones del humano y mediciones pendientes

> Ningún agente las da por tomadas. Cada una lleva una recomendación que el humano puede cambiar.

## Decisiones

| # | Pregunta | Opciones | Recomendación | Por qué |
|---|---|---|---|---|
| D1 | ¿Qué stack? | A. TS + React + three.js · B. Todo Rust · C. Streamlit · D. Mejorar la página actual | **A**, con D como plan B | Rápido, estático, visual y con plan B ([`05-stack.md`](05-stack.md)) |
| D2 | ¿Dónde entra Rust? | Nunca · Núcleo en WASM si se mide · Escritorio con Tauri · Todo | **Núcleo en WASM solo si se mide**, más Tauri si se elige D3 | Hoy el cálculo tarda menos de 1 ms en JS |
| D3 | ¿Ejecutable de escritorio como plan B? | Sí (Tauri 2) · No | **Sí**, si hay tiempo el viernes | El sábado no hay garantía de red ni de navegador |
| D4 | ¿Orden **por cliente** dentro de cada perfil? | No · Medirlo primero · Sí | **Medirlo primero** (M1) | El orden por perfil está cerca de su techo: 34 % con el 25 %. Por cliente puede ser más alto, pero solo se puede mostrar en local |
| D5 | ¿Qué agregados se publican en la web? | Ninguno (solo local) · Conteos redondeados · Datos sintéticos con la misma forma · Preguntar a la organización | **Preguntar a la organización**; mientras tanto, solo local | No está claro si 20 agregados son redistribución |
| D6 | ¿Asistente de IA que explique el plan? | No · Plantilla fija · LLM con candado | **Plantilla fija** (P2) | Sin red el sábado y sin riesgo de cifras inventadas. La jurado de Indra puede valorar la IA: se cuenta como siguiente paso |
| D7 | ¿Las diapositivas usan capturas del MVP? | Sí · No | **Sí, de la vista 2D** | Una sola fuente visual. El 3D va en vivo, no en la diapositiva |

## Mediciones que faltan (antes de prometerlas)

| # | Qué medir | Cómo | Para qué decisión |
|---|---|---|---|
| M1 | Ganancia por cliente en agosto: con el 25 % de los clientes ordenados por la probabilidad de LightGBM, ¿qué % de los desembolsos se capta? | Caché de la ficha 200 (pliegue sin agosto), igual que §363 de la ficha 500 | D4 |
| M2 | Fórmula de "clientes no molestados" | Σ por perfil no llamado de clientes × (1 − tasa), con su prueba | D-3 |
| M3 | Banda total de desembolsos esperados en octubre | Sorteos del posterior (R08) × clientes por perfil | D-2 |
| M4 | ¿Las reglas del evento admiten código hecho antes del sábado? | Leer la rúbrica y las bases del vie 4 dic | Alcance del viernes |
| M5 | Tamaño real del bundle y cuadros por segundo del 3D en la laptop de la demo | Primer build | Presupuesto de [`07`](07-buenas-practicas.md) |

## Lo que ya está decidido (fuera de este documento)

- El modelo está congelado y los finales son 03 + 04 + 05 (R03, R08, `registro.md`).
- Solo se usan agregados por perfil y nada de datos de clientes en git (ficha 700, AGENTS.md).
- El pitch lo investiga y arma el humano. Estos `.md` solo sirven de insumo.
