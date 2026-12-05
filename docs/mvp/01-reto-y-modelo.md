# 01 · Qué se pidió y qué hace nuestro modelo

## Lo que pidió la organización

| Fase | Qué | Cuándo | Fuente |
|---|---|---|---|
| Kaggle | 20 tasas, una por perfil: la proporción de clientes que recibirá un crédito de consumo en octubre de 2025, **en cualquier entidad** | Hasta el vie 4 dic, 6:00 pm | [`enunciado.md`](../reto-2/enunciado.md) |
| Clasificación | Pasan los 10 mejores del ranking privado (14 perfiles) | Vie 4 dic, 7:00 pm (ya publicado: ver «Resultado privado» más abajo) | [`evaluacion.md`](../evento/evaluacion.md) |
| Construcción | **MVP** con mentores, laptops propias, internet e IA libres | Sáb 5 dic, 9:00 am – 3:00 pm | Administrador (jue 3 dic), [`calendario.md`](../evento/calendario.md) |
| Semifinal técnica | Solo diapositivas sobre el modelo, ante 3 jurados | Sáb, después de las 3:00 pm | [`evaluacion.md`](../evento/evaluacion.md) |
| Gran Final | Pitch de 7 minutos con el hilo Problema → Solución → Impacto, ante 5 jurados más 1 sorpresa | Sáb, al cierre | [`storytelling.md`](../evento/storytelling.md) |

**La rúbrica de la semifinal no está en el repo** (el 3 dic se esperaba para el vie 4 dic; `evaluacion.md` aún no la trae). Lo que dice este módulo sobre cómo se gana es inferencia.

## El problema de negocio, en una frase

Un banco quiere saber **a qué perfiles llamar primero** en su campaña de crédito de consumo, para **no molestar a quien no está interesado** ([`enunciado.md`](../reto-2/enunciado.md)).

## Qué hace el modelo, en 4 pasos simples

1. **Agrupa a los clientes en 20 perfiles.** Las filas dicen cuánto avanzó el cliente en pagar sus cuotas y las columnas qué parte de su deuda está en este banco. La regla coincide con el mapa oficial en el 99.9985 % de los casos ([hallazgo 1](../investigacion/hallazgos.md)).
2. **Calcula la forma:** cuánto más o menos pide cada perfil frente al promedio. Mezcla LightGBM entrenado sin julio con la historia de cada perfil, corregida por cambios de composición (forma 019, ficha 500 §360).
3. **Fija el nivel:** cuántos clientes piden en promedio en octubre, ≈ 20.0 %. **El nivel no sale de las variables.** LightGBM predijo 18.5 % para julio y el real fue 28.4 % ([hallazgo 6](../investigacion/hallazgos.md)). Se estimó con el ranking público ([ficha 002](../investigacion/experimentos/002-nivel-octubre.md)).
4. **Ajusta el contraste γ:** cuánto se separan los perfiles altos de los bajos. Con eso se cubrían 3 escenarios en las 3 finales (a 3 dic, la terna propuesta era 03, 04 y 05; el 4 dic, 14:42, 04 salió y entró 11, y los finales marcados fueron **03 + 05 + 11**, [R15](../investigacion/experimentos/R15-terna-con-d1.md)).

## Cifras que se pueden decir (verificadas)

| Cifra | Valor | Fuente |
|---|---|---|
| Mejor MAE público propio | 0.008250 (`envio-11`), 5.º de 12 equipos en la tabla pública (4 dic, 13:12). A 3 dic eran 0.008674 (`envio-06`) y 8 equipos | [`registro.md`](../../envios/registro.md), [`cierre-kaggle.md`](../investigacion/cierre-kaggle.md) |
| **Resultado privado (Kaggle, 4 dic, 7:00 pm)** | Finales marcados 03 + 05 + 11: **12.º puesto con 0.005530** (el de `envio-03`). Corte del 10.º: 0.005250; 1.º: 0.004308. El 06, que no marcamos, sacó 0.004181 y habría sido 1.º | [`registro.md`](../../envios/registro.md) («Resultado privado»), [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md) |
| MAE privado esperado de la terna (predicho el 3 dic) | Mediana 0.0096 (p05 0.0056, p95 0.0166); con un prior más ancho, mediana 0.011. **El real quedó por debajo del p05** (0.005212 con 03 + 04 + 05; 0.005530 con 03 + 05 + 11): esa banda no describía bien octubre | registro, [R06](../investigacion/experimentos/R06-prior-del-abc.md), [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md) |
| Piso de azar: el error que queda aun conociendo la probabilidad exacta de cada cliente | ≈ 0.0058 | [hallazgo 7](../investigacion/hallazgos.md) |
| De dónde sale el error privado esperado | 58 % azar de octubre, 38 % deriva de octubre + forma, 5 % nivel y γ | [R08](../investigacion/experimentos/R08-techo-del-error.md) |
| Orden de los perfiles frente al orden perfecto | Llamando al 25 %, a ≤ 0.4 puntos en mayo, junio, julio y agosto; Spearman 0.90–0.98 | ficha 500 §363 |
| Agosto como prueba (el modelo no lo vio) | El 25 % de los clientes concentra el 34.3 % de los desembolsos. Al 50 %, el 63.7 % | ficha 500 §363 |
| Top 5 de octubre | P16, P11, P17, P12 y P06; el mismo en las 3 finales y con las formas v1 y 019 | ficha 500 §362 |
| Columna con 100 % de la deuda en el banco (P05, P10, P15, P20) | Siempre la tasa más baja (8–13 %): 30.8 % de los clientes y 15.8 % de los desembolsos esperados | hallazgo 3, ficha 500 §362 |
| Intervalo por perfil (envío 05) | P16: 0.298 (0.269–0.328); P10: 0.094 (0.083–0.105) | ficha 500 |
| Reproducibilidad | Los 5 primeros envíos se regeneran con el mismo md5 (a 3 dic; según `docs/investigacion/README.md`, 03–06, 10, 11 y 12 se regeneraron al bit el 4 dic) | ficha 500 §344 |

## El hallazgo que más sirve al negocio

**La demanda está en los clientes que tienen casi toda su deuda en otros bancos y ya pagaron buena parte de sus cuotas** (P16, P11 y P17: columna 0–25 %, filas avanzadas). El objetivo cuenta un desembolso en *cualquier* entidad. Para el banco, eso es una carrera: **si no los llama primero, otro banco se lleva ese crédito.** Es lectura del equipo sobre datos verificados. Conviene validarla con un mentor de banca.

## Lo que el modelo NO sabe (y el MVP debe mostrar)

- El nivel del mes: julio subió a 28.4 % sin aviso en las variables.
- La deriva propia de cada perfil en octubre (τ): el ranking público casi no la acota ([R06](../investigacion/experimentos/R06-prior-del-abc.md)).
- Si llamar *causa* el crédito. Los datos no traen un grupo de control, así que es propensión, no *uplift*. Ver [`04-diferenciacion.md`](04-diferenciacion.md).

## Qué salidas del modelo puede usar el MVP

| Salida | Dónde está | ¿Puede ir a git? |
|---|---|---|
| 20 tasas de cada envío | `envios/*.csv` | Sí |
| Clientes de prueba por perfil (20 conteos) | `datos/mapa_perfiles_reto2.csv` | **No** por ahora (ficha 700). Ver D5 en [`09-decisiones.md`](09-decisiones.md) |
| Sorteos del posterior ABC (3 545 que aciertan las 6 observaciones públicas) | `datos/cache/` (R08) | Solo agregados (cuantiles por perfil); decisión D5 |
| Curva de ganancia por mes (backtest) | `pitch_campana.py` | Sí (agregada) |
| Probabilidad por cliente (LightGBM) | Caché de la ficha 200 | **No.** Solo local; decisión D4 |
