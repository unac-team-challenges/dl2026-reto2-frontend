# 06 · Diapositivas de la semifinal (borrador de 7)

> **Estado: borrador para el humano (5 dic).** Semifinal técnica: solo diapositivas sobre el modelo, 3 jurados por sala. El MVP queda para la final. La **rúbrica de la semifinal no está en el repo** ([`../evento/evaluacion.md`](../evento/evaluacion.md) dice que no está publicada): el orden y el lenguaje salen de los perfiles de los jurados y del taller de storytelling, y son inferencia del equipo.
> Jurados de semifinal: Raúl Mogollón (riesgos y cumplimiento), María Emilia Arias (ciencia de datos en auditoría), Víctor Galván (programación competitiva) y Miguel Zevallos (riesgo de crédito). Palabras y preguntas por jurado: [`03-jurado-y-lenguaje.md`](03-jurado-y-lenguaje.md).
> Hechos del privado: [`../../envios/registro.md`](../../envios/registro.md), sección «Resultado privado». Cifras que se pueden y no se pueden decir: [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) §4.

## Hilo y tiempos (7 min = 420 s)

El hilo del taller es **Problema → Solución → Impacto** ([`../evento/storytelling.md`](../evento/storytelling.md)). En semifinal pesa el modelo, y el centro de gravedad es la honestidad sobre el privado: es lo que un jurado de riesgo y de auditoría premia y lo que se nota si se esconde.

| # | Diapositiva (título = conclusión) | Bloque del hilo | Segundos |
|---|---|---|---|
| 1 | Llamar a todos desperdicia 4 de cada 5 llamadas | Problema | 40 |
| 2 | Cada tasa es nivel × forma: la forma se aprende, el nivel no se puede predecir | Solución | 60 |
| 3 | El orden de los perfiles se sostiene en 4 meses que el modelo no vio | Solución (prueba) | 60 |
| 4 | Predijimos un error 2.7× mayor que el real: el centro del modelo habría sido 1.º y lo que marcamos, 12.º | Prueba honesta | 90 |
| 5 | Lo aprendido: ir al centro y ponerle precio a cada desvío | Solución (cambio) | 70 |
| 6 | Cada envío se rehace bit a bit desde su commit | Confianza | 45 |
| 7 | Para la campaña: llamando al 25 % de los clientes se capta 34 % de la demanda | Impacto | 55 |
| | **Total** | | **420** |

**Reglas de diseño para todas** (taller, diap. 11 y 12): un solo gráfico o una sola cifra grande por diapositiva; nada de 3D ni de tortas; todo en gris salvo un color de acento para lo que sostiene la conclusión; sin leyenda si bastan etiquetas directas; ninguna tabla densa en pantalla (las tablas de este archivo son para el orador). Ningún nombre, logo ni color de un banco real. Todo es agregado por perfil: ninguna fila de clientes.

---

## Diapositiva 1 · Llamar a todos desperdicia 4 de cada 5 llamadas

**(b) Qué se ve.** Una sola cifra grande: **≈ 1 de cada 5**, con la leyenda pequeña «clientes que pedirán un crédito de consumo en octubre (estimado: 20.0 %)». Nada más.

**(c) Nota del orador (40 s).** «El reto pide 20 tasas, una por perfil: la proporción de clientes que recibirá un crédito de consumo en octubre en cualquier entidad. Se mide con el error absoluto medio contra 14 perfiles ocultos, así que el problema es de calibración, no de clasificar clientes. Llamar a todos molesta a cuatro de cada cinco y es riesgo de conducta: Indecopi ya multó a tres bancos por llamadas sin consentimiento.» Decir «estimado»: el nivel de octubre nunca se conoció con certeza.

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| Nivel de octubre | ≈ 20.0 % (estimado, no observado) | [`cierre-kaggle.md`](../investigacion/cierre-kaggle.md), [ficha 002](../investigacion/experimentos/002-nivel-octubre.md) |
| 20 perfiles, tasa por perfil, «en cualquier entidad» | definición del reto | [`../reto-2/enunciado.md`](../reto-2/enunciado.md) |
| 14 perfiles privados (70 %) y MAE | regla de evaluación | [`../evento/evaluacion.md`](../evento/evaluacion.md) |
| Multas a 3 bancos (primera instancia) | S/ 1 537 250, 1 116 280 y 411 840 (más de S/ 3 millones) | [`../mvp/10-fuentes.md`](../mvp/10-fuentes.md), vía [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) §4 |

---

## Diapositiva 2 · Cada tasa es nivel × forma: la forma se aprende, el nivel no se puede predecir

**(b) Qué se ve.** Barras del **nivel por mes**: mayo 18.2 %, junio 18.2 %, **julio 28.4 % (acento)**, agosto 19.4 % y octubre ≈ 20.0 % con borde punteado y rotulada «estimado». Debajo, una sola línea: `tasa del perfil = nivel × forma`.

**(c) Nota del orador (60 s).** «Separamos dos cosas: la forma, cuánto más o menos pide cada perfil frente al promedio, que es estable y se aprende con LightGBM y la historia corregida por composición; y el nivel del mes, que no se puede predecir con las variables. Un LightGBM entrenado sin julio dijo 18.5 % para julio y fue 28.4 %, y nueve métodos publicados de estimación de prevalencia fallan julio por 7 a 11 puntos. Por eso el nivel 0.200 de octubre lo estimamos con el ranking público, no con las variables, y eso es una debilidad que declaramos.»

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| Nivel por mes | 18.2 / 18.2 / 28.4 / 19.4 %; octubre ≈ 20.0 % | [`cierre-kaggle.md`](../investigacion/cierre-kaggle.md), [hallazgo 4](../investigacion/hallazgos.md) |
| LightGBM sin julio predice julio | 18.5 % frente a 28.4 % real | [hallazgo 6](../investigacion/hallazgos.md) |
| 9 cuantificadores publicados fallan julio | error 0.07–0.11 en la tasa (7–11 puntos) | [ficha 200](../investigacion/experimentos/200-metodos-externos.md), «Decisión y por qué» |
| El nivel 0.200 sale del ranking público | T entre 0.195 y 0.2075; más probable 0.200–0.2025 | [ficha 002](../investigacion/experimentos/002-nivel-octubre.md) |
| Forma 019 | LightGBM sin julio + historia corregida por composición | [`cierre-kaggle.md`](../investigacion/cierre-kaggle.md) «El modelo en simple», [ficha 500](../investigacion/experimentos/500-codigo-y-pitch.md) §360 |

---

## Diapositiva 3 · El orden de los perfiles se sostiene en 4 meses que el modelo no vio

**(b) Qué se ve.** La **curva de ganancia de agosto**: el modelo (línea de acento), el orden perfecto (casi encimado, gris) y el azar (diagonal gris). Una anotación directa en el punto del 25 %: «34.3 % de la demanda». En una línea pequeña: «4 meses, cada uno sin verlo: 33.2–34.3 %; perfecto: 33.5–34.3 %».

**(c) Nota del orador (60 s).** «Validamos por mes, nunca con partición aleatoria: se entrena sin el mes y se mide en él. Llamando al 25 % de los clientes, el modelo capta entre 33.2 % y 34.3 % de la demanda en los cuatro meses, a menos de medio punto del orden perfecto, julio incluido; la correlación de rangos va de 0.90 a 0.98. El intervalo de 90 % por perfil contuvo la tasa real entre el 85 % y el 100 % de las veces, con el nivel real conocido; con solo el azar binomial habría cubierto 55 % en junio. Esto prueba el orden; no prueba el nivel, que es la diapositiva siguiente.»

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| Curva de agosto, 25 % de clientes | 34.3 % (modelo) = 34.3 % (perfecto); azar 25 % | [ficha 500](../investigacion/experimentos/500-codigo-y-pitch.md) §363 |
| 4 meses sin verlos | modelo 33.2–34.3 %; perfecto 33.5–34.3 %; Spearman 0.983 / 0.899 / 0.962 / 0.968 | ficha 500 §363, tabla de robustez |
| Cobertura del IC 90 % | mayo 100 %, junio 85 %, agosto 100 %, julio 90 %; solo azar: 95 / 55 / 90 / 70 % | ficha 500 §361 (con el nivel real conocido) |
| Validación por mes, sin fuga | pliegues por mes; julio como prueba que nunca se usó para elegir | [ficha 400](../investigacion/experimentos/400-banco-forma-208.md) |

---

## Diapositiva 4 · Predijimos un error 2.7× mayor que el real: el centro del modelo habría sido 1.º y lo que marcamos, 12.º

**(b) Qué se ve.** Un **gráfico de mancuernas** (predicho hueco, real lleno) para los tres envíos con predicción individual registrada: 06, 10 y 11. Dos líneas verticales: «1.º: 0.004308» y «corte del 10.º: 0.005250». El 06 en acento (real 0.004181, a la izquierda del 1.º); los demás en gris. Un rótulo único: «Marcados 03 + 05 + 11: 12.º, 0.005530».

| Envío | Predicho (E[MAE privado], envío único) | Real (privado) | Veces |
|---|---|---|---|
| 06 (centro, no marcado) | 0.0114 | 0.004181 | 2.7× |
| 10 (mezcla) | 0.01146 | 0.004288 | 2.7× |
| 11 (panel reciente, marcado) | 0.01320 | 0.006989 | 1.9× |

Las veces son un cálculo propio sobre estas cifras (predicho ÷ real). El caso de la regla escrita el 3 dic va en la nota, no en el gráfico.

**(c) Nota del orador (90 s).** «Escribimos nuestra predicción antes de ver el privado, y falló en una sola dirección: el simulador de incertidumbre sobreestimó el error entre 1.9 y 2.7 veces. La regla que dejamos escrita el 3 de diciembre decía que, si la terna caía fuera de 0.0056 a 0.0166, el simulador no describía octubre; la terna original sacó 0.005212, debajo del límite, y la regla se disparó. Por eso no usamos ese simulador para ninguna banda. Los finales que marcamos, 03, 05 y 11, quedaron 12.º con 0.005530; el centro del modelo, el 06, que no marcamos, sacó 0.004181 y habría sido 1.º. Lo decimos tal cual: el error fue nuestro, en cubrirnos con desvíos para escenarios que no ocurrieron.» Si preguntan por qué el privado salió más bajo que todas las predicciones: la causa **no está investigada**; decir que es hipótesis.

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| Finales marcados | 03 + 05 + 11, 12.º, 0.005530; corte del 10.º 0.005250; 1.º 0.004308 | [`../../envios/registro.md`](../../envios/registro.md), «Resultado privado» |
| Envío 06 | 0.004181 (no marcado); público 0.008674 | `registro.md` |
| Predicción registrada del 06, 10 y 11 | 0.0114 / 0.01146 / 0.01320, columna «Qué cambió» (antes de subir) | `registro.md` filas 06, 10, 11; `mvp/escenarios.py` (`PREDICCION`) |
| Regla del 3 dic y rango de la terna | p05 / mediana / p95 = 0.0056 / 0.0096 / 0.0166; «si queda fuera, el ABC no describía octubre» | `registro.md`, «Predicción registrada del ranking privado»; commit `efa0020` |
| Terna original 03 + 04 + 05 | mejor de las 3 = 0.005212 (de la tabla privada: 04) | `registro.md`, «Resultado privado» (cálculo propio: el mínimo de 0.005530, 0.005212 y 0.007942) |
| Las predicciones del público sí acertaron | 7 de 7 envíos del 4 dic | [`cierre-kaggle.md`](../investigacion/cierre-kaggle.md), hallazgo 5 |
| Contraste completo predicho frente a real | tabla de la ficha | [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md) (misma aritmética sobre `registro.md`) |

---

## Diapositiva 5 · Lo aprendido: ir al centro y ponerle precio a cada desvío

**(b) Qué se ve.** **Barras horizontales** del costo, en puntos de MAE privado, de cada desvío frente al centro (06 = 0), cada una rotulada con lo que cambió: «Contraste 0.90 (envío 03): +0.0013», «Panel reciente (envío 11): +0.0028» y «Nivel +2.5 % (envío 05): +0.0038». Las tres en acento; la línea del centro, en gris.

**(c) Nota del orador (70 s).** «Cada vez que nos alejamos del centro del modelo, el privado empeoró: el contraste 0.90 costó 0.0013, el panel reciente 0.0028 y subir el nivel 2.5 % costó 0.0038. Es una sola observación, octubre con 14 perfiles, así que es un costo observado y no una ley. El cambio de producto es ese: el centro es el valor por defecto, y cada desvío se muestra con su costo. La lista de a quién llamar no depende del escenario: los cinco perfiles prioritarios (P16, P11, P17, P12 y P06) son los mismos en los tres finales originales. Lo que se mueve es el cuánto, y ese va como rango, no como número.» Decir también: la decisión de mostrar el 06 por defecto se tomó **después** de ver el privado (D8).

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| Costos de los desvíos | 0.005530 − 0.004181 = +0.0013; 0.006989 − 0.004181 = +0.0028; 0.007942 − 0.004181 = +0.0038 | `registro.md` («Resultado privado»); resta propia, también en [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) ★ 3 |
| Qué cambió en cada envío | 03: nivel 0.200, γ 0.90; 05: nivel 0.205, γ 1.00; 11: LightGBM solo con agosto + panel; 06: nivel 0.200, γ 1.00 | `registro.md` filas 03, 05, 06, 11 |
| Top 5 de octubre | P16, P11, P17, P12, P06, iguales en los 3 finales originales (03, 04, 05) | [ficha 500](../investigacion/experimentos/500-codigo-y-pitch.md) §362 |
| Top 5 con el 11 incluido | «igual en 6 de 7 escenarios»; solo el 11 mete a P01 en el 4.º puesto (0.16 puntos) | [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) ★ 1 (**cálculo no revisado**) |
| El 06 por defecto se decidió después del privado | D8 | [`../mvp/09-decisiones.md`](../mvp/09-decisiones.md) |

Según la nota del 5 dic del doc 13, la mejora ★ 3 (costo de cada desvío y «lo que predijimos y lo que pasó») ya está en el MVP tras el commit `e40528d`. Aun así, comprobarlo en pantalla antes de decir «el producto ya muestra el costo de cada desvío»; la semifinal es solo diapositivas, así que basta una captura en 2D.

---

## Diapositiva 6 · Cada envío se rehace bit a bit desde su commit

**(b) Qué se ve.** Una cadena de cuatro cajas en una línea: `tag envio-NN` → `commit` → `md5 del CSV` → `regenerar: REPRODUCIDO`. Encima, la cifra grande: **12 envíos, 12 tags**.

**(c) Nota del orador (45 s).** «Cada envío a Kaggle está atado a un tag y a un commit, con su md5 y sus predicciones escritas antes de subir. Los cinco primeros se regeneraron con el mismo md5 y los envíos 07 al 12 se comprobaron volviendo a correrlos. Eso permite a un auditor rehacer cualquier cifra de estas diapositivas. Una precisión: está probado que el 06 existe como centro del modelo desde el 3 de diciembre a las 21:15; no está probado que lo eligiéramos antes del privado como valor por defecto, y no lo decimos.»

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| 12 envíos con tag y commit | `envio-01` … `envio-12` (tags de git) y una fila por envío | [`../../envios/registro.md`](../../envios/registro.md) |
| 01–05 regenerados con el mismo md5 | los 5 «REPRODUCIDO» | [ficha 500](../investigacion/experimentos/500-codigo-y-pitch.md), tabla de md5 |
| 07–12 | md5 igual al del tag (comandos por envío) | `registro.md`, «Regeneración de 01–05…» (06: lleva `.json` desde el inicio; **confirmar que se regeneró**) |
| Predicciones antes de subir | commit `efa0020` (3 dic, 11:48) y `892ac37` (3 dic, 21:15, envío 06) | `git log`; `registro.md` |

---

## Diapositiva 7 · Para la campaña: llamando al 25 % de los clientes se capta 34 % de la demanda

**(b) Qué se ve.** Una cifra grande: **34.3 %** («de la demanda de agosto llamando al 25 % de los clientes; azar: 25 %»), con la nota pequeña «agosto, un mes que el modelo no vio». Sin segundo gráfico.

**(c) Nota del orador (55 s).** «El resultado práctico es una lista que no cambia con el escenario y un número, el de créditos, que es un rango. En agosto, con el 25 % de los clientes se llegó al 34 % de la demanda, igual que la lista perfecta; por crédito colocado, 2.8 llamadas a quien no lo quería frente a 4.2 al azar. Para octubre, los cinco perfiles prioritarios concentran cerca de 32 % de la demanda con 24 % de los clientes: es una estimación nuestra, no un resultado. No medimos causalidad ni soles: lo siguiente es un A/B por perfil. No ganamos Kaggle; lo que tenemos es un orden que se sostiene y un registro honesto de cuánto no sabemos.»

**(d) Fuentes.**

| Cifra | Valor | Fuente |
|---|---|---|
| Agosto, 25 % de clientes | 34.3 % de la demanda (azar 25 %) | [ficha 500](../investigacion/experimentos/500-codigo-y-pitch.md) §363 |
| Llamadas a quien no lo quería por crédito | 2.8 (modelo) frente a 4.2 (azar) en agosto; 30–35 % menos en 4 meses | [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) ★ 2. Revisé la aritmética con los niveles de `cierre-kaggle.md` (modelo: (0.25 − 0.343 × 0.194) ÷ (0.343 × 0.194) = 2.8; azar: 4.2). **El doc 13 la deja pendiente de revisor: no decirla como verificada hasta que lo confirme** |
| Octubre, 5 perfiles prioritarios | ≈ 32 % de la demanda con 24 % de los clientes (31.6–32.8 %) | ficha 500 §362; **estimación, no resultado**; calculada con los 3 finales originales |
| «Demanda», no «desembolsos del banco» | `TARGET` es crédito en cualquier entidad | [`../reto-2/datos.md`](../reto-2/datos.md), [`../reto-2/enunciado.md`](../reto-2/enunciado.md) |
| Sin soles ni causalidad | no hay ticket ni costo por llamada verificados; propensión no es *uplift* | [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) §3 y §4 |

---

## Láminas de reserva (no cuentan en los 7 minutos)

| Reserva | Visual (una sola) | Para qué pregunta | Fuente |
|---|---|---|---|
| R-A · El público de 6 perfiles engañó | Dispersión público (x) frente a privado (y) de los 12 envíos; 11 y 06 rotulados | «¿Se sobreajustaron al público?» El 11 fue el mejor público (0.008250) y el 10.º de nuestros 12 en privado (0.006989); el 06 fue el 6.º en público y el 1.º en privado. Correlación de rangos público-privado ≈ 0.4 sin el 01 (n = 11; cálculo propio sobre la tabla) | `registro.md` («Resultado privado») |
| R-B · Qué se probó y no sirvió | Lista corta, sin gráfico | «¿Probaron otros modelos?» CatBoost y XGBoost (+0.0001 a +0.0002 peor), datos sintéticos, nivel desde variables (p = 0.50), terna optimizada perfil por perfil (sobreajusta) | [`cierre-kaggle.md`](../investigacion/cierre-kaggle.md) |
| R-C · Columna 100 | Barras: 30.8 % de los clientes frente a 15.8 % de la demanda | «¿Qué aprende el modelo?» Quien tiene toda su deuda en el banco pide la mitad (8–13 % de tasa) | ficha 500 §362; [hallazgo 3](../investigacion/hallazgos.md) |
| R-D · Piso de azar | Una cifra: 0.0058 | «¿Cuánto error es irreducible?» El piso estimado era 0.0058; el 06 sacó 0.0042, por debajo: el estimador del piso estaba mal, no la métrica | [hallazgo 7](../investigacion/hallazgos.md), `registro.md` |

---

## Pendientes del humano (no los inventé)

1. **«Si quedaron 12.º, ¿por qué están en la semifinal?»** La respuesta oficial no está en el repo ([`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) §5). Nadie debe improvisarla. Hace falta saber: qué comunicó la organización, qué regla de clasificación aplicó y si es verdad lo que se asume. Cuántos equipos hay en la tabla privada ya está verificado: **16** (leída en Kaggle el 5 dic), así que fuimos **12.º de 16**, no el último; el 11.º, Team Markowitz (0.005263), quedó a 0.000013 del corte. Quién más entró por la ampliación de cupos no consta.
2. **La rúbrica de la semifinal** (criterios, pesos, tiempo de preguntas). [`../evento/evaluacion.md`](../evento/evaluacion.md) la sigue dando por pendiente. Con ella hay que reordenar las diapositivas y los segundos.
3. **Hecho sensible, para decidir si se dice.** Con la terna original (03 + 04 + 05), el mejor de los tres habría sido 0.005212, menor que el corte del 10.º (0.005250); esa terna habría quedado 10.º, el último puesto que clasificaba ([R16](../investigacion/experimentos/R16-privado-vs-prediccion.md)). El cambio del 4 dic a las 14:42 (04 sale, entra 11) coincide con quedar fuera. **No usarlo como excusa**: la decisión se tomó con la evidencia de ese momento (R15).
4. **Qué del MVP se menciona** (la semifinal es solo diapositivas). La nota del 5 dic del doc 13 dice que ★ 1, ★ 2 y ★ 3 ya están en el MVP, y que **faltaban** «quedamos 12.º» en la primera línea de la vista de evidencia (ya está en el rediseño de este PR), el consentimiento como límite y la respuesta sobre la semifinal. No decir «el producto muestra X» de lo que falte.
5. **Confirmación del revisor** de «2.8 frente a 4.2 llamadas por crédito» (doc 13, ★ 2) y del «top 5 igual en 6 de 7 escenarios».
6. **Herramienta y diseño:** PowerPoint, Slides o Slidev (decisión P6 de [`05-decisiones.md`](05-decisiones.md)); el color de acento (uno solo) y la paleta apta para daltonismo, la misma del MVP. Quién habla en cada diapositiva. PDF de respaldo.
7. **Ficha R16** ([`R16-privado-vs-prediccion.md`](../investigacion/experimentos/R16-privado-vs-prediccion.md)): apareció sin commitear mientras escribía esto (está en el árbol de trabajo como archivo nuevo). Coincide con las cifras de este borrador. Confirmar que entra al PR antes de citarla en pantalla; la fuente firme sigue siendo `registro.md`.
8. **Causa de que el privado saliera tan bajo.** No está investigada. Cualquier explicación («octubre fue benigno», «azar») es hipótesis y se dice como tal.

---

## Preguntas difíciles de jurado

Base: la tabla de [`../mvp/13-mejoras-semifinal.md`](../mvp/13-mejoras-semifinal.md) §5, ampliada con los hechos de `registro.md`. Responder con el hecho primero, sin adjetivos.

| # | Pregunta (jurado probable) | Respuesta basada en hechos |
|---|---|---|
| 1 | «Si quedaron 12.º, ¿por qué están en la semifinal?» (cualquiera) | **Pendiente del humano.** No improvisar. Ver «Pendientes» 1. |
| 2 | «¿Eligieron el 06 después de ver el resultado?» (Arias) | «El 06 existe como centro del modelo desde el 3 de diciembre, 21:15 (tag `envio-06`, commit `892ac37`) y su predicción quedó escrita antes de subir. Que sea el valor por defecto del producto lo decidimos el 4 de diciembre por la noche, ya con el privado publicado. Lo decimos tal cual.» |
| 3 | «Su predicción falló 2.7×: ¿por qué creerles?» (Zevallos, Arias) | «Porque la escribimos antes y la regla se disparó: el simulador sobreestimó el error en 1.9× a 2.7×, siempre en la misma dirección. No usamos ese simulador para ninguna banda. Lo que sí está validado es el orden de los perfiles, en cuatro meses sin verlos.» |
| 4 | «¿Cómo sé que no se sobreajustaron al ranking público?» (Arias) | «El público tiene 6 perfiles y engañó: nuestro mejor público, el 11 con 0.008250, fue de los peores privados, 0.006989. La forma no se eligió por el público. El nivel 0.200 sí salió de él ([ficha 002](../investigacion/experimentos/002-nivel-octubre.md)) y lo declaramos como limitación.» |
| 5 | «¿Qué pasa si octubre es como julio?» (Zevallos) | «La lista no cambia: en julio, con 25 % de clientes, captó 33.5 % frente a 33.9 % del perfecto. Lo que cambia es el número de créditos, que es un rango; julio fue 28.4 % de nivel contra 18–19 % de los otros meses.» |
| 6 | «¿Por qué marcaron tres envíos distintos?» (Zevallos, Mogollón) | «Para cubrir escenarios de octubre; Kaggle toma el mejor de los tres. Resultó un error: los desvíos costaron +0.0013, +0.0028 y +0.0038 frente al centro, que no marcamos. De ahí sale el cambio de producto: centro por defecto y cada desvío con su costo.» |
| 7 | «¿Está calibrado?» (Zevallos) | «Por perfil, el intervalo de 90 % cubrió 85 % a 100 % de las tasas reales en cuatro meses, con el nivel real conocido. El nivel de octubre no lo conocemos: lo estimamos, y el privado del centro, 0.004181, indica que forma y nivel estuvieron cerca, pero es un solo mes y 14 perfiles.» |
| 8 | «¿Por qué no un modelo por cliente?» (Galván) | «La métrica es por perfil, así que lo que importa es la calibración. Por perfil ya estamos a 0.4 puntos o menos del orden perfecto; por cliente no lo hemos medido y no lo prometemos.» |
| 9 | «¿Cómo prueban el consentimiento ante Indecopi?» (Mogollón) | «Hoy, como un límite de la capacidad de llamadas; el registro con hash está en construcción en la CLI. No lo presentamos como terminado» (doc 13, ★ 6 y §5). Si el humano no lo ha construido, decirlo así. |
| 10 | «El 06 sacó 0.0042: ¿mérito o suerte?» (Galván, Zevallos) | «Con un mes y 14 perfiles no se separan. Sí sabemos que cinco envíos del mismo centro (06, 08, 10, 07 y 12) quedaron entre 0.0042 y 0.0044, así que no es un valor aislado, pero no son independientes. Además, el piso de azar que estimábamos, 0.0058, estaba por encima: nuestro estimador del piso estaba mal.» |

---

## Qué NO decir

- **«Ganamos Kaggle» o «somos 1.º».** El 06 *habría sido* 1.º; no lo marcamos. Decir «habría», nunca «fue».
- **«El 06 por defecto se fijó antes del privado.»** Lo decidimos el 4 dic por la noche, después de verlo (D8).
- **«Nuestra predicción acertó»** o cualquier banda que salga del ABC. La regla del 3 dic se disparó.
- **«Llegamos al piso de azar.»** El 06 sacó 0.0042; el piso estimado de 0.0058 estaba mal.
- **«Cubrimos los escenarios» como virtud.** Es el error que contamos en la diapositiva 4.
- **«8 equipos»** (la cifra vieja). Fueron 12 en la tabla pública; no inventar el total del privado.
- **«Los líderes del público sondearon el ranking.»** Es inferencia nuestra.
- **Soles, ahorro, ROI o «desembolsos del banco».** `TARGET` es crédito en cualquier entidad.
- **Causalidad o efecto de la llamada, orden por cliente, retiro de AFP.** No hay datos que lo sostengan.
- **Una razón de por qué estamos en la semifinal** que no haya dado el humano.
- **Una explicación de por qué el privado salió bajo** («octubre fue fácil», «azar») como si fuera un hecho: es hipótesis.
- **«El producto ya muestra X»** de algo que no corre (consentimiento, costo del desvío, molestias por crédito).
- **El nombre de un banco real** (se dice «varios bancos») ni datos de clientes en pantalla.

---

## Contradicciones a corregir (no las reescribí)

Líneas de [`02-guion-7-min.md`](02-guion-7-min.md) y de [`../evento/guion-pitch.md`](../evento/guion-pitch.md) que ya no son ciertas tras el privado. El número de línea es el del archivo en el árbol de trabajo del 5 dic.

### `docs/pitch/02-guion-7-min.md`

| Línea | Dice | Problema | Corrección sugerida |
|---|---|---|---|
| 13 (Prueba, 3:30–4:30) | «Lo predijimos antes de saberlo, y esto pasó.» | Suena a acierto. La predicción no cayó en su banda: el real quedó debajo del p05 y el simulador sobreestimó 2.7× | «Lo predijimos antes de saberlo, y nos equivocamos: esto pasó.» |
| 14 (Impacto) | «Desembolsos esperados con banda…» | La banda salía del ABC, que sobreestimó 2.7×. Además `TARGET` es demanda en cualquier entidad, no desembolsos del banco | Créditos esperados como **rango por niveles de mes reales**, y hablar de demanda |
| 14 (Impacto) | «llamadas sin consentimiento evitadas», «prueba de consentimiento ante Indecopi» | El consentimiento no está construido (doc 13, ★ 6): promesa sin respaldo | Decir «límite de capacidad»; el registro con hash, «en construcción» |
| 12 (Solución) | «los créditos esperados con su banda» | Misma banda del ABC | Rango por escenario de nivel (18.2 % a 28.4 %) |
| 25 (Semifinal, punto 4) | «piso de azar 0.0058» como parte de la validación | El 06 sacó 0.004181, por debajo de ese piso: el piso estaba mal estimado | Quitar o presentar como «piso estimado que resultó alto» |
| 26 (Semifinal, punto 5) | «58 % azar, 38 % deriva y forma, 5 % nivel y γ (R08)» y «la predicción registrada frente al privado» | Esa descomposición sale del mismo simulador que se equivocó 2.7×. Presentarla como «incertidumbre honesta» ya no es cierto | Mostrar el error del simulador, no su descomposición |
| 35 (Reglas) | «Si el resultado privado sale fuera de la banda, se dice igual y se explica (azar de octubre, R08).» | Salió fuera de la banda, y la explicación «azar de octubre» **no está establecida** (el real fue más bajo, no más alto) | «Se dice igual; la causa no está investigada» |
| 13 (Prueba) | «resultado privado real del vie» | Falta decir **12.º con 0.005530** y que el 06 habría sido 1.º | Insertar los números de la diapositiva 4 |

### `docs/evento/guion-pitch.md`

| Línea | Dice | Problema | Corrección sugerida |
|---|---|---|---|
| 14 (diap. 4) | «Por eso elegimos 3 finales con niveles y contrastes distintos (0.195–0.205), que cubren los escenarios de octubre [R03]» | Es exactamente lo que ya no es una virtud. Además 04 (0.195) salió: los finales fueron 03 + 05 + 11 (niveles 0.200–0.205, y el 11 con otra forma). El título «El nivel del mes no se predice: se cubre» ya no se sostiene | Reescribir como «el nivel no se predice, y cubrirnos con desvíos nos costó» |
| 15 (diap. 5) | Título «Cada tasa lleva su intervalo, y el intervalo cumple» | Cumplió en meses pasados con el nivel real conocido; en octubre el simulador sobreestimó el error 2.7× | «El intervalo cumplió en 4 meses con el nivel real; en octubre fue demasiado ancho» |
| 16 (diap. 6) | «los 5 perfiles prioritarios (P16, P11, P17, P12, P06) son los mismos en los 3 finales» y «~32 % con el 24 % de los clientes» | Verdad solo para 03, 04 y 05. Con el 11 el 4.º puesto cambia (entra P01, doc 13 ★ 1) | «los mismos en 6 de 7 escenarios (cálculo sin revisar)» |
| 17 (diap. 7) | KPI «5/5 envíos reproducidos · MAE»; «la predicción registrada (o el resultado real, si ya salió)» | Ya son 12 envíos y el resultado real ya salió | «12 envíos con tag y commit»; el MAE es 0.005530 (12.º) y 0.004181 del 06 |
| 17 (diap. 7) | «208 variantes probadas y descartadas» | Otras fichas dicen «más de 270» (línea 38) y «300+» (`cierre-kaggle.md`). Tres cifras para lo mismo | Unificar y citar la ficha 400 (208 variantes) o la que cuente 300+ |
| 25 (Gran Final, punto 3) | «el 1.35×» | 34.3 ÷ 25 = 1.37 en agosto; 1.35 no tiene fuente en este archivo | Citar de dónde sale el 1.35 o usar «34.3 % frente a 25 %» |
| 32 (pregunta 1) | «Lo cubrimos con 3 finales.» | Cubrir con 3 finales fue el error | «Lo mostramos como rango; cubrirlo con desvíos nos costó» |
| 33 (pregunta 2) | «por eso los finales lo cubren de 0.195 a 0.205» | 04 (0.195) ya no es final | «los finales 03 y 05 usaron 0.200 y 0.205 y 11 otra forma» |
| 35 (pregunta 4) | «`pipeline.py regenerar` rehace los 5 envíos» | Solo cubre 01–06; 07–12 usan otros scripts | «12 envíos con tag; 01–06 con `pipeline.py regenerar`» |

### Otros archivos con líneas desactualizadas (fuera de lo que pidieron revisar)

- [`03-jurado-y-lenguaje.md`](03-jurado-y-lenguaje.md) línea 26: «Elegimos por validación y registramos la predicción del privado antes de saberlo.» Los finales se eligieron con el privado esperado del ABC, no solo con validación, y la predicción no acertó.
- [`03-jurado-y-lenguaje.md`](03-jurado-y-lenguaje.md) línea 8: presenta «la predicción registrada antes del resultado» como lo que se le muestra a Arias; ahora hay que mostrarla *junto con* su fallo.
- [`README.md`](README.md) línea 12: «la predicción del error privado quedó registrada antes del resultado y se contrasta con lo que Kaggle reveló»: correcto, pero falta que no cayó en su banda.
- [`../evento/storytelling.md`](../evento/storytelling.md) línea 124: «Prueba de confianza … 0.0096 (entre 0.0056 y 0.0166)… Después, el MAE privado real»; el real ya se conoce.
