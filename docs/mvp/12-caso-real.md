# 12 · Caso real para el MVP y el pitch: "Octubre de 2025"

> Pedido del humano el 4 dic (respuestas a D4 y D5): recrear un caso real y conocido de Perú, cuyos resultados ya se sepan, para contrastarlo con lo que dice el MVP. Lo marcado como **hipótesis** no se dice como hecho en el pitch.

## Por qué octubre de 2025

El reto predice **octubre de 2025**. Ese mes coincidieron dos hechos públicos y verificables:

| Hecho | Qué pasó | Fuente |
|---|---|---|
| **8.º retiro de AFP** | La ley salió el 20 sep 2025. Hasta 4 UIT (S/ 21 400) en armadas. Solicitudes desde el **21 oct 2025**; primeros pagos en noviembre y los últimos hacia febrero de 2026. La SBS esperaba ~S/ 31 000 millones y salió menos, por cuentas sin fondos | Infobae, Gestión, El Peruano, El Comercio |
| **Fiscalización de llamadas comerciales** | Indecopi transcribe ~7 millones de audios con IA. El consentimiento se puede revocar de palabra y el banco tiene que probarlo. Hay multas a BBVA, Scotiabank e Interbank y procesos abiertos contra otros | El Peruano, Andina, Gestión |
| Crédito de consumo | +7 % a septiembre de 2025 y +8 % a marzo de 2026 | SBS vía El Comercio, BCRP |

**Hipótesis (sin verificar):** el retiro de AFP pudo bajar la necesidad de crédito en octubre y noviembre de 2025, porque parte del dinero se usa para pagar deudas. En el 7.º retiro, la SBS estimó entre 21 % y 28 % para ese uso. El recuadro 8 del Reporte de Inflación del BCRP (marzo de 2026) analiza los 8 retiros: **leerlo antes de afirmarlo.**

## Qué resultados reales se pueden contrastar con el MVP

| Contraste | Qué dice el MVP | Resultado real | Cuándo se conoce |
|---|---|---|---|
| 1. **Error privado de Kaggle** | Predicción registrada **antes** de conocerlo (3 dic, 11:48, commit `efa0020`): mediana 0.0096 (p05 0.0056 – p95 0.0166) | **Ya conocido (4 dic, 7:00 pm): fuera de la banda, por debajo del p05.** La terna registrada 03 + 04 + 05 sacó 0.005212 y la terna marcada 03 + 05 + 11 sacó 0.005530. Detalle en [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md) | Vie 4 dic, 7:00 pm |
| 2. Backtest por cliente en agosto (M1) | "Si llamabas primero a estos clientes, captabas X %" | Los `TARGET` reales de agosto (el modelo no los vio) | Ya disponible; falta medir |
| 3. Contexto del mes | Nivel de octubre ≈ 20.0 % (estimado) | Series de crédito de consumo de la SBS y del BCRP de oct–dic 2025 | Público; falta descargar y leer |
| 4. Riesgo legal | Clientes no molestados y llamadas sin consentimiento evitadas | Multas de Indecopi ya impuestas | Ya público |

El contraste 1 es el más fuerte porque **la predicción quedó registrada en git antes de que saliera el resultado** (`envios/registro.md`, commit `efa0020`). Y el resultado **no cayó dentro de la banda**:

- Predicción registrada: p05 / mediana / p95 = 0.0056 / 0.0096 / 0.0166 para la terna 03 + 04 + 05.
- Real: 03 + 04 + 05 sacó 0.005212 (la mejor de las tres, el 04) y la terna que sí marcamos, 03 + 05 + 11, sacó 0.005530 (12.º; el corte del 10.º fue 0.005250). Ambas quedan **por debajo** del p05 de 0.0056: el error fue menor que el más bajo que habíamos considerado razonable.
- La regla escrita ese día dice: si el MAE privado queda fuera de 0.0056–0.0166, «el modelo generativo del ABC no describía bien octubre». La regla se cumplió. Lo honesto es contarlo así: **la incertidumbre del simulador no era honesta; sobreestimó el error** (para el 06, predicho 0.0115 frente a real 0.004181, unas 2.7 veces más). No se cuenta como un acierto de la banda ni se reinterpreta la banda después.
- Por lo mismo, ninguna banda de la app debe salir de ese simulador. Ver [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md).

## "Llamar primero a estos clientes" (D4)

1. **¿Liberan los datos de octubre después del cierre?** Kaggle no suele publicar las respuestas del privado y la organización habló de "data oculta". **Preguntar el viernes en el canal; no contar con ello.**
2. **Si no las liberan:** se demuestra con **agosto**. El modelo se entrenó sin agosto, se ordena a los clientes y se compara con su `TARGET` real (M1). Es un resultado real y verificable, solo en local, porque son datos de clientes.
3. **Para lo que se muestra en público:** clientes sintéticos con la misma forma por perfil (P16 alto, columna 100 baja), generados con semilla fija. Se dice que son sintéticos.

## El caso ficticio que recrea lo real

- **Banco:** "Banco Andino" (nombre ficticio, igual que el banco ficticio del reto). **No se usa el nombre, el logo ni los colores de un banco real.**
- **Escena:** octubre de 2025. El banco prepara su campaña de consumo el mismo mes en que empiezan las solicitudes del 8.º retiro de AFP y en que Indecopi sanciona las llamadas sin permiso.
- **Pregunta del caso:** con capacidad para llamar al 25 % de su cartera, ¿a quién llama primero, cuántos créditos espera y a cuántos clientes deja de molestar?
- **Final del caso:** el viernes a las 7:00 pm Kaggle reveló cómo le fue en realidad (contraste 1): 12.º con 0.005530, y el 06, que no marcamos, habría sido 1.º con 0.004181 ([R16](../investigacion/experimentos/R16-privado-vs-prediccion.md)).

## Relación con el jurado y el evento

| Jurado | Qué del caso le habla |
|---|---|
| Raúl Mogollón (Comité de Riesgos de Asbanc) | Riesgo de conducta y cumplimiento: consentimiento y multas |
| Luis Eduardo San Martin (Banco Mundial, evaluación de impacto) | Predicción registrada antes del resultado, contrafactual y A/B como siguiente paso |
| Omar F. (BBVA Perú) | **Sensible:** BBVA tiene la multa más alta. Se habla de la industria (varios bancos y procesos abiertos), **nunca de un solo banco** |
| Ana Silvonio (Indra) | Indecopi ya usa IA para fiscalizar; los bancos necesitan IA que les ayude a cumplir |

## Pendiente (antes de usarlo)

- [ ] Leer el recuadro 8 del BCRP (marzo de 2026) y confirmar o descartar la hipótesis.
- [ ] Descargar las series de la SBS y del BCRP de oct–dic 2025 (crédito de consumo).
- [ ] Medir M1 (backtest por cliente en agosto).
- [ ] Preguntar a la organización si liberan los datos de octubre y qué agregados se pueden publicar (D5).
