# 03 · Jurado: palabras que conectan y temas sensibles

Perfiles publicados en [`evaluacion.md`](../evento/evaluacion.md). Las palabras sugeridas son criterio del equipo.

| Jurado | Fase | Palabras que conectan | Qué mostrarle | Pregunta que puede hacer |
|---|---|---|---|---|
| Raúl Mogollón: riesgos y cumplimiento, Comité de Riesgos de Asbanc, ISO 31000 y 37301 | Semifinal | Riesgo de conducta, gestión de riesgos, cumplimiento, consentimiento, trazabilidad | Registro de consentimientos encadenado y lista que excluye a quien revocó | "¿Cómo prueban el consentimiento ante Indecopi?" |
| Maria Emilia Arias Condori: IA en auditoría | Semifinal | Pista de auditoría, reproducibilidad, sin fuga de datos | md5, commit, `regenerar` y la predicción registrada antes del resultado | "¿Cómo sé que no se sobreajustaron al ranking público?" |
| Victor Racsó Galván Oyola: ICPC, Data Science | Semifinal | Complejidad, determinismo, eficiencia | Núcleo en TypeScript con pruebas; plan = ordenar 20 perfiles, O(n log n); bandas con miles de sorteos en milisegundos | "¿Por qué no un modelo por cliente directo?" |
| Miguel Antonio Zevallos Castillo: riesgo de crédito | Semifinal | Calibración, estabilidad entre cortes, segmentación | Forma estable mes a mes, julio atípico y columna 100 | "¿Qué pasa si octubre es como julio?" |
| Luis Eduardo San Martin: Banco Mundial, evaluación de impacto | Final | Contrafactual, línea base, A/B, *uplift* | Azar vs modelo vs perfecto; el A/B como siguiente paso | "¿La llamada causa el crédito o solo lo anticipa?" |
| Ana Silvonio: IA y Data en Indra | Final | Adopción, IA aplicada, escala | Tres versiones; agentes vía MCP; IA local con candado | "¿Cómo se integra en un banco real?" |
| Omar F.: ingeniero sénior en BBVA Perú, ex-CTO | Final | Arquitectura, sin internet, costo cero | Un núcleo y cuatro destinos; pruebas; demo en vivo | "¿Qué pasa con 5 millones de clientes?" |

## Temas sensibles

- **BBVA tiene la multa más alta y uno de los jurados de la final trabaja ahí.** Se dice "la industria" o "varios bancos" y se muestran juntas las multas y los procesos abiertos. Nunca se señala a un solo banco ni se burla de nadie.
- **El banco del reto y el del pitch son ficticios.** Ningún parecido de marca con un banco real.
- **El retiro de AFP** solo se menciona si el recuadro 8 del BCRP lo respalda (N4 en [`../mvp/09-decisiones.md`](../mvp/09-decisiones.md)).
- **No prometer causalidad:** propensión no es *uplift*. Decirlo antes de que lo pregunten suma credibilidad con el jurado del Banco Mundial.

## Respuestas cortas que conviene ensayar

| Pregunta | Respuesta (borrador) |
|---|---|
| "¿Por qué su MAE público no es el mejor?" | "Solo hay 6 perfiles públicos y es un número ruidoso. Elegimos por validación y registramos la predicción del privado antes de saberlo." |
| "¿Por qué no predicen el nivel del mes?" | "Porque las variables no lo traen: en julio el modelo dijo 18.5 % y fue 28.4 %. Por eso mostramos escenarios con banda en vez de un número falso." |
| "¿Esto escala?" | "El cálculo es por perfil y por cliente ordenado: es lineal. El núcleo es TypeScript y corre en una laptop sin internet." |
| "¿Y los datos personales?" | "La web solo muestra agregados o datos sintéticos. Los datos de clientes no salen de la máquina." |

Más preguntas en [`../evento/guion-pitch.md`](../evento/guion-pitch.md).
