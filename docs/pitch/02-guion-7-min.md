# 02 · Guion de 7 minutos (estructura)

Hilo obligatorio del taller: **Problema → Solución → Impacto** ([`storytelling.md`](../evento/storytelling.md)). Los tiempos son metas para ensayar.

## Gran Final (pitch con demo)

| Tiempo | Bloque | Qué se ve | Mensaje (una frase) | Fuente |
|---|---|---|---|---|
| 0:00–0:25 | Apertura | Llamada simulada ([`01`](01-apertura-llamada.md)) | "Esta llamada no debió hacerse." | — |
| 0:25–1:15 | Problema | 3 tarjetas KPI: crédito de consumo +8 %, ~7 millones de audios revisados por Indecopi con IA, más de S/ 3 millones en multas a 3 bancos | "Los bancos llaman más, y llamar mal ya cuesta." | [`../mvp/03`](../mvp/03-mercado-y-competencia.md) |
| 1:15–1:45 | Insight | Matriz 4 × 5 en 2D, con P16, P11 y P17 resaltados | "La demanda está en quien ya pagó sus cuotas y tiene su deuda en otros bancos. Si no lo llamas primero, otro banco se lleva ese crédito." | [`../mvp/01`](../mvp/01-reto-y-modelo.md) |
| 1:45–3:30 | Solución (demo en vivo) | MVP: mover la capacidad → la lista de llamadas, los créditos esperados con su banda y los clientes no molestados. El relieve 3D gira de mayo a octubre (10 s) | "Le dices cuántas llamadas puedes hacer y te dice a quién llamar primero." | MVP |
| 3:30–4:30 | Prueba | Curva de agosto (modelo vs azar vs perfecto) y la predicción registrada frente al **resultado privado real del vie** | "Lo predijimos antes de saberlo, y esto pasó." | Ficha 500, `registro.md` |
| 4:30–5:30 | Impacto | Desembolsos esperados con banda, clientes no molestados, llamadas sin consentimiento evitadas. Terminal: un agente usa el MCP en 10 s | "Más créditos por llamada, menos clientes molestos y prueba de consentimiento ante Indecopi." | MVP (M2, M3) |
| 5:30–6:30 | Siguiente paso | Piloto con A/B (llamar a la mitad de cada perfil) para medir *uplift*. Web, escritorio y MCP listos | "El siguiente paso es medir cuánto causa la llamada, no solo a quién llamar." | [`../mvp/04`](../mvp/04-diferenciacion.md) |
| 6:30–7:00 | Cierre | Llamada en espejo: el cliente que sí quería | "Esta vez, el banco llamó a quien sí lo necesitaba." | — |

## Semifinal (solo diapositivas, jurado de riesgo y auditoría)

El mismo hilo, con más peso en el modelo y menos en la demo:

1. Apertura con el video de la llamada (opcional, ≤ 20 s).
2. Problema e insight (igual que en la final).
3. **Modelo en 4 pasos** (perfiles, forma, nivel y contraste) y por qué el nivel del mes no se predice desde las variables (julio: 18.5 % predicho frente a 28.4 % real).
4. **Validación sin fuga:** pliegues por mes, backtest de mayo a agosto y piso de azar 0.0058.
5. **Incertidumbre honesta:** de dónde sale el error (58 % azar, 38 % deriva y forma, 5 % nivel y γ; R08) y la predicción registrada frente al privado.
6. Reproducibilidad: md5, commit y `regenerar`.
7. Capturas del MVP como "cómo se usa" (2D).

## Reglas del guion

- **Un mensaje por bloque.** El título de cada diapositiva es la conclusión.
- La palabra "MAE" aparece una sola vez en la final, en el bloque de prueba.
- Las cifras de la demo deben coincidir con las de las diapositivas: misma versión de `datos.json`.
- Si el resultado privado sale fuera de la banda, se dice igual y se explica (azar de octubre, R08). Esconderlo cuesta más credibilidad.
