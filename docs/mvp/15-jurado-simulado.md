# 15 · Jurado simulado: informes finales

Rescatado el 5 dic 2026 de la sesión que se detuvo por el límite de uso (00:45). Son los informes
finales de los subagentes que simularon al jurado y a una usuaria real. Se copian tal cual; ningún
dato de la competencia viene fila por fila.

## Estado

| Revisor | Estado | Nota |
|---|---|---|
| IA en auditoría | terminado | 6/10 |
| Riesgo y cumplimiento | terminado (segunda vuelta, reemplaza a la primera) | 5/10 |
| Riesgo de crédito | terminado (segunda versión) | 6/10 |
| Algoritmos y data science | terminado; llegó después del corte, la sesión aún no lo resumió | 6/10 |
| Usuaria real: jefa de campaña | terminado | «sí, pero solo para ordenar perfiles» |
| Balotario de preguntas | **falló** por el límite de uso; no dejó informe | — |
| Tres jurados de la final | **no lanzados** todavía | — |

Pendiente al reanudar:

1. Verificar el posible fallo que señaló Riesgo de crédito: en la lista completa, las barras de
   demanda acumulada de las filas 7 a 20 miden lo mismo.
2. Relanzar el balotario de preguntas.
3. Lanzar los tres jurados de la final.
4. Convertir los hallazgos en cambios del MVP.


## IA en auditoría

Informe final (2026-12-05T05:44:39.978Z).

### 1. Veredicto
Producto honesto y bien hecho, con trazabilidad por envío que pocos equipos traerán. Pero la cifra central depende de una elección hecha al ver el privado, y el impacto no se mide contra lo que el banco ya hace. **Nota: 6/10.** `evaluacion.md` no trae la rúbrica de la semifinal (dice «aún no publicados»), así que la nota sale de mi criterio de auditora.

### 2. Mis 3 preguntas en la sala
1. **La más incómoda.** «Ustedes marcan como "recomendado" el envío 06 después de ver el privado. Además, su registro dice que el nivel de 20 % salió de sondear el ranking público de octubre. En noviembre no hay Kaggle. ¿Qué regla escrita hoy elige el escenario y el nivel? ¿Cuánto se habría equivocado esa regla en octubre?»
2. «Su lista perfecta por perfiles capta 34 % llamando al 25 %: 1,35 veces el azar. ¿Cuántos créditos más y cuántas llamadas menos significa en soles? ¿Y frente a la lista que el banco ya usa, no frente al azar?»
3. «Si la jefa de campaña firma mañana, ¿qué me entregan a mí como auditora? Necesito quién generó la lista, cuándo, con qué datos y qué versión. ¿Quiénes son los 685 clientes de P18? ¿Cómo pruebo que no se llamó a nadie que retiró su consentimiento?»

### 3. Hallazgos, del que más puntos cuesta al que menos
1. **Elección después de ver el resultado** (04, 07, `envios/registro.md`).
   - El bloque «Mejores modelos» ordena por MAE privado. «Recomendado» se decidió después del 4 de diciembre.
   - El sello «5 de 7 escenarios» usa 7 envíos de 12, también elegidos después. Faltan el 12 (0.004408), el 09, el 04, el 02 y el 01.
   - El nivel 0.200 vino del ranking público: la fila 02 del registro dice «nivel elegido por el ranking». Es información de octubre que en producción no existiría.
   - El texto «era el centro desde el 3 dic» es cierto, pero no cubre esto.
   - Mejora: llamarlo «centro fijado el 3 dic (tag), antes del privado» y quitar el orden por privado. Decir de dónde salió el 20 %. Mostrar los 12 envíos en el sello. Dejar escrita la regla para el mes siguiente.
2. **Impacto sin línea base real y con falsa precisión** (03, cli.txt).
   - «≈ 4,598» lleva 4 cifras y ninguna banda. El rango 12,421–19,382 es solo el mínimo y el máximo histórico de la tasa de la cartera; no es la incertidumbre del plan.
   - El techo del enfoque por perfiles es 34 %, y nadie lo dice en la vista de decisión.
   - No hay soles ni comparación contra la práctica actual del banco.
   - Mejora: dar el plan como rango (por ejemplo, 4,2–5,6 mil). Agregar la línea «techo por perfiles: 34 %». Proponer una prueba A/B como siguiente paso.
3. **Rastro de auditoría incompleto** (07, cli.txt).
   - Hay md5 y commit por envío, y eso está bien.
   - Faltan la fecha y hora de generación, el usuario, la versión de la app y el hash de `datos.json`.
   - La web no tiene botón de exportar; solo la CLI exporta, y con SHA-256. Las pantallas muestran md5 recortado a 8 caracteres.
   - Mover la tasa media o γ (la diferencia entre perfiles) no deja registro.
   - «P18 (42 % del perfil)» no dice con qué criterio se eligen esos 685 clientes.
   - Mejora: una constancia en pantalla y en el CSV con todo eso. Marcar «ajuste manual» cuando se mueve un deslizador. Escribir la regla del perfil parcial.
4. **Cifras que no cuadran entre pantallas y CLI.**
   - La CLI da «veces sobre el azar 1.35» y «no molestados 42134». La web da «2.7 frente a 4.0» y no muestra «no molestados». Esos 42,134 no son los 51,186 no llamados: la definición está oculta.
   - «Clientes» vale 685 en la web y 1632 en la CLI para P18 (en la CLI, 1632 con «parte 42 %»).
   - La guía (paso 6) promete «4 meses reales». La captura 07 de escritorio muestra 3 meses, sin agosto, con el encabezado de la tabla abajo. La de móvil sí muestra 4.
   - La barra de pestañas fija tapa contenido en 04, 06 y 07. En 07 tapa justo el párrafo que explica la elección después del privado.
   - Mejora: mismos KPI y mismas definiciones en la web, la CLI y el MCP, y una prueba que compare sus salidas.
5. **Validación «sin ver ese mes» que sí ve el futuro** (07).
   - Para predecir mayo se entrena con junio a agosto. Solo agosto es una prueba fuera de tiempo de verdad.
   - Mejora: titular la tabla «dejar un mes fuera». Agregar una validación hacia adelante (entrenar mayo a julio, predecir agosto) como la cifra principal.
6. **Cumplimiento.** El caso cita a Indecopi, pero el producto no filtra por consentimiento. Mejora: un paso visible de «excluir sin consentimiento» antes de calcular el plan.
7. **Pestaña 3D** (08). El taller de storytelling pide no usar 3D, y en esta captura no se ve la marca del paso 5. Resta poco; que quede como algo extra.

### 4. Lo que me convence y no deben tocar
- Las predicciones quedaron registradas en git antes del resultado. Admiten que se sobreestimaron 2,7 veces y que lo que marcaron como finales les costó la clasificación (recuadro rojo de 04).
- La tabla de envíos con md5 y commit, y «la app reproduce cada envío con error ≤ 0.000001».
- Solo usan agregados por perfil. El apartado «Lo que no sabemos» dice que es propensión y no efecto, y que no hay orden dentro de cada perfil.
- La tabla de evidencia con modelo, lista perfecta y azar en cada mes.
- El centro va por defecto y cada desvío muestra su costo.
- La decisión está arriba y la evidencia a un clic.

### 5. Si solo tuvieran 1 hora
Reescribir el panel de escenarios para que no parezca elegido al ver el resultado:
- «Centro fijado el 3 dic, antes del privado», sin la etiqueta «recomendado» y sin ordenar por privado.
- Una línea que diga que el 20 % salió del ranking público.
- La regla escrita para noviembre.

Ese es el punto donde la sala les puede quitar más puntos.

No comprobé el código, el contenido del CSV que exporta la CLI ni si lo que falla en las capturas de escritorio de 04, 06 y 07 (agosto y la barra) es un error real de la app o solo de la herramienta de captura.


## Riesgo y cumplimiento

Informe final (2026-12-05T05:44:52.799Z).

### 1. Veredicto (reemplaza el informe anterior; aplica el ajuste del coordinador)
Es un MVP honesto y trazable, pero todavía no es un producto para un banco. No mide impacto en dinero ni el efecto real de la llamada, no tiene un camino para usarse el lunes, no filtra consentimiento y su KPI principal exagera lo que el banco gana. **Nota: 5/10.** `evaluacion.md` no publica criterios ni pesos de semifinal, así que la nota es criterio de jurado de riesgos.

### 2. Mis preguntas en la sala (las de un pitch, no técnicas)
1. Impacto: «¿Cuántos soles más gana el banco en octubre con su lista frente a llamar como hoy? No me diga probabilidades: dígame créditos que *este* banco coloca y cuánto cuesta.»
2. Adopción y regulación: «Si el lunes se lo compro, ¿qué pasa el martes? ¿Quién saca los 20 perfiles del sistema del banco, quién quita a quien no dio consentimiento o está en "Gracias, no insista", y quién firma la lista?»
3. (La incómoda) Ética: «Su perfil n.º 1 es gente que ya debe en otros bancos. Si en seis meses ese grupo cae en mora, ¿la culpa es del modelo, de la jefa de campaña o de ustedes?»

### 3. Hallazgos, de más a menos puntos
1. **No hay impacto medido; solo propensión** (03-decidir y 07-evidencia: «Lo que no sabemos: … propensión, no efecto», al pie y en gris).
   - Problema: lo único que se ve es 34 % frente a 25 % al azar (1.35 veces). No hay soles, ni costo por llamada, ni línea base de cómo elige hoy el banco. El backtest por cliente de agosto (M1) sigue pendiente según `12-caso-real.md`. Sin eso, el «impacto» del pitch es una promesa.
   - Mejora: llevar una lámina con el piloto: «Octubre: 50 % de cada perfil llamado y 50 % como grupo de control al azar. Éxito = desembolsos en el banco por cada 100 llamadas, frente al control.» Agregar un KPI en soles con el costo por llamada y el margen por crédito como supuestos visibles y editables.
2. **El KPI «Créditos que capta tu plan ≈ 4 598» exagera** (03-decidir; en cli.txt, «Créditos captados»).
   - Problema: el objetivo es un desembolso en *cualquier* entidad, no en este banco. Un jurado de riesgos lo lee como una meta inflada y deja de creer lo demás.
   - Texto: «≈ 4 598 clientes del grupo llamado tomarían un crédito en octubre, en cualquier entidad. Cuántos gana el banco depende de la oferta.» Cambiar también «por cada crédito colocado» por «por cada cliente que tomará crédito».
3. **Consentimiento y lista de no llamar ausentes** (03-decidir, 05-capacidad-50).
   - Problema: el universo son los 68 248 clientes. Es el riesgo regulatorio del momento (Ley 29733, Código del Consumidor, multas de Indecopi en 2025) y el propio caso de octubre lo usa como gancho del relato.
   - Mejora: un embudo encima del deslizador: «Cartera 68 248 → sin consentimiento −X → "Gracias, no insista" −Y → revocaron −Z → contactables N». El deslizador topa en N.
4. **Ética y sobreendeudamiento** (titular de 03-decidir).
   - Problema: «Llama primero a quien… tiene su deuda en otros bancos» suena a ir detrás del endeudado. No hay ningún tope ni advertencia.
   - Texto bajo el titular: «La lista dice quién buscará crédito, no a quién aprobarlo. La evaluación de capacidad de pago no cambia.» Para P16, presentar la oferta como compra de deuda o consolidación.
5. **No hay camino de adopción ni dueño** (todas las capturas).
   - Problema: no se dice qué datos debe entregar el banco, cada cuánto se recalcula, quién aprueba ni cómo llega la lista al marcador del call center. Los 7 escenarios y la tasa se mueven sin registro (04-ajustes-envio05).
   - Mejora: una lámina «Del lunes al mes 1»: datos de entrada (avance de cuotas y deuda en el banco por cliente), un dueño en Riesgos, aprobación del Comité, CSV firmado (ya tienen SHA-256) que entra al marcador, y revisión si la semana 1 se sale del rango.
6. **El usuario no está validado** (`02-publico-y-jurado.md`).
   - Problema: «Lucía» es ficticia y la capacidad del 25 % es un supuesto. No hay ni una conversación con una jefa de campaña real.
   - Mejora: si no la hubo, decir en una línea «Supuesto: 25 %; lo confirmamos en el piloto». No inventar validaciones.
7. **Habla de concurso dentro de un producto de banco** (04-ajustes-envio05).
   - Problema: «error en Kaggle», «γ» y «nos costó la clasificación» aparecen en la vista de decisión.
   - Mejora: dejarlo solo en 07-evidencia. En el pitch, «Kaggle» va como credencial en una sola línea.
8. **El perfil partido no tiene regla** (03-decidir: «P18 (42 % del perfil)»).
   - Problema: no se sabe a qué 685 clientes se llama.
   - Mejora: elegirlos al azar con una semilla registrada; eso mismo sirve de grupo de control del hallazgo 1.
9. **Distracciones.**
   - El candado de «casi no depende del escenario» da una falsa certeza.
   - La pestaña 3D (08) va contra el taller de storytelling.
   - En 07-evidencia de escritorio falta agosto y el encabezado de la tabla sale abajo (en móvil está bien).

### 4. Lo que me convence y no debe tocarse
- La trazabilidad: md5, commit y cada envío reproducible.
- La confesión «predijimos 0.0114, fue 0.0042» y la regla «el centro va por defecto».
- Solo agregados por perfil y cálculo local.
- Rangos sacados de meses reales y el aviso a 50 % de que la lista sí depende del escenario.
- Una primera pantalla que responde «¿a quién llamo?» en 3 segundos.

### 5. Si solo hubiera 1 hora
Una sola lámina de **piloto medible con grupo de control** (hallazgo 1), que incluya el filtro de consentimiento como paso 0, más el cambio de nombre del KPI de «créditos captados» (5 minutos). Con eso respondo impacto, adopción y regulación a la vez, y es justo donde hoy pierden más puntos.

---
No vi la app en vivo; los defectos visuales pueden venir de la captura. Cité las leyes sin número de artículo. Como la semifinal es «solo con diapositivas», casi todo esto cuenta más en las láminas que en la demo.


## Riesgo de crédito

Informe final (2026-12-05T05:45:37.636Z).

### 1. Veredicto
Con el ajuste del equipo (preguntas de pitch y de negocio), mi nota baja. Hoy es un buen ordenador de demanda, no un caso de negocio: no dice cuánto gana el banco, cuánto riesgo toma, ni cómo se usa el lunes en el contact center.
**Nota: 5/10.** `evaluacion.md` no trae la rúbrica: decía que llegaba el vie 4 dic y el archivo no se actualizó. La nota sale de mi criterio de comité de riesgos.

### 2. Mis 3 preguntas, como en la sala
1. «Si mañana apruebo esto, ¿cuántos soles gana el banco en octubre después de pérdidas esperadas y del costo de las llamadas? ¿Cuántos de esos 4,598 créditos se quedan con nosotros y no con el banco de la competencia?»
2. **(La incómoda)** «Me piden llamar primero a quien tiene casi toda su deuda en otros bancos y ganas de endeudarse más. ¿Cómo sé que no le estoy prestando al cliente que se está sobreendeudando, y quién responde ante el comité si esa cosecha entra en mora?»
3. «¿Cuál es el siguiente paso concreto? ¿Un piloto con grupo de control, con qué banco o área, en cuánto tiempo y con qué cifra deciden si sigue?»

### 3. Hallazgos, de más a menos puntos (aprox.)
1. **No hay impacto en dinero ni en riesgo (−1.5).** En 03 los KPI son créditos y llamadas, ninguno en soles ni en mora. Un gerente aprueba campañas por margen neto de pérdida esperada; «34 %» no le dice si conviene.
   - Mejora: una tarjeta «Resultado esperado» con 4 supuestos editables y visibles: ticket, tasa, mora esperada por perfil y costo por llamada. Si no hay datos, dejar los supuestos en blanco, pero que existan.
2. **Promete colocación y mide demanda del sistema (−1).** En 03 dice «Créditos que capta tu plan ≈ 4,598» y «crédito colocado». El objetivo es un desembolso en *cualquier* entidad. Los perfiles prioritarios tienen 0–25 % de su deuda en el banco, así que lo más probable es que su banco principal se los lleve. Un jurado de crédito lo detecta en 10 segundos y deja de creer el resto.
   - Mejora: «≈4,598 clientes tomarán un crédito (en este u otro banco)», más una línea: «cuántos se quedan aquí: lo mide el piloto».
3. **Sin filtro de riesgo ni de sobreendeudamiento (−1).** En 03 y 06 solo se ordena por propensión. El comité pide primero: calificación Normal, sin atrasos, cuota sobre ingreso y número de entidades. Los datos lo traen y la app no lo usa.
   - Mejora: un semáforo de riesgo por perfil. Para P16, P11 y P06, la oferta recomendada es **compra de deuda** (sube la participación del banco sin sumar deuda), no crédito nuevo.
4. **No se puede adoptar tal cual (−0.5).** La lista es de perfiles; el contact center marca clientes. El orden dentro del perfil «aún no lo medimos» (07) y P18 entra «42 % del perfil» sin decir cuál 42 %. No se ve tampoco el filtro de consentimiento, cuando el propio equipo vende el riesgo de multas de Indecopi.
   - Mejora: «Exportar lista para el discador» con IDs, filtrada por consentimiento vigente y con un 10 % de grupo de control.
5. **No hay siguiente paso medible (−0.5).** En 07, «Lo que no sabemos: propensión ≠ efecto» es honesto, pero no propone nada.
   - Mejora: cerrar con «Piloto de 4 semanas: llamar a la lista frente a un control al azar; decide la diferencia de desembolsos *propios* y de mora a 90 días».
6. **El titular se equivoca de palanca (−0.25).** Según la grilla de 03, lo que separa la demanda es la deuda en otros bancos: el promedio de cada columna va de 26.7 % a 10.4 %. El avance de cuotas solo mueve 2.4 pp entre filas. Además, los 6 primeros van de 25.2 a 29.1 %, así que el orden del 1 al 6 cae dentro del ruido mensual.
   - Mejora: «No empieces por quien tiene toda su deuda aquí».
7. **Falla la prueba de los 3 segundos (−0.25).**
   - «34 %» parece una tasa de conversión. Mejor: «1 de cada 3.7 llamados termina en crédito; al azar, 1 de cada 5».
   - «0.16 puntos» no dice de qué.
   - La γ aparece en la pantalla de decisión.
   - En 04, el aviso sobre la «clasificación» habla de Kaggle; a una jefa de campaña no le importa.
   - En 04, 06 y 07 la barra de pestañas flota a media página.
8. **El rango es de toda la cartera, no del plan (−0.25).** «≈4,598» va sin banda. Con la misma fuente, el plan daría unos 4,200–6,500; ese rango tiene que ir junto a la cifra.

### 4. Lo que me convence
- La pregunta está bien elegida: a quién llamar con la capacidad que tengo. El control de capacidad es el lenguaje de un jefe de campaña.
- Probaron cada mes sin verlo, julio incluido, y el orden aguanta. El rango sale de meses reales, no de un simulador.
- Son honestos: registraron la predicción antes del resultado, reconocen el error al elegir los finales y no inventan soles. Eso da confianza ante un comité.
- Cada cifra tiene trazabilidad (md5, commit) y solo se muestran agregados.

### 5. Lo único que cambiaría con 1 hora
Una tarjeta «Para el comité» debajo de los KPI con tres líneas:
1. Qué ofrecer: compra de deuda a P16, P11 y P06, no crédito nuevo.
2. Qué filtro de riesgo se aplica antes de llamar, con su semáforo por perfil.
3. El piloto con grupo de control y la cifra que decide si sigue.

Además, cambiar «capta» por «tomarán un crédito (en cualquier banco)». Son 5 minutos y evitan perder al jurado en el primer KPI.

No revisé el código ni los datos: el rango de 4,200 a 6,500 es una regla de tres mía con los totales de la captura 03, no una cifra de la app. El semáforo de riesgo supone que se pueden sacar agregados por perfil del corte de septiembre; no lo comprobé.


## Algoritmos y data science

Informe final (2026-12-05T05:45:59.542Z).

### 1. Veredicto
Es un tablero de propensión honesto y con cifras que cuadran. Pero decide poco: ordena 20 casillas cuyo techo ya está alcanzado y optimiza créditos en cualquier banco, no los del banco. **6/10.** `evaluacion.md` no trae la rúbrica de la semifinal (dice «llega el vie 4 dic»), así que la nota usa criterios inferidos.

### 2. Mis tres preguntas en la sala
1. «Si su jefa de campaña aplica solo la regla "no llamar a quien tiene toda su deuda en nuestro banco", ¿cuántos créditos pierde frente a su herramienta? Con su propia tabla me salen unos 450 de 4,598. Y su rango para octubre se mueve en más de 2,000. ¿Qué gana el banco con ustedes?»
2. «¿Cuánto puede fallar el 4,598 que ve la jefa? ¿Cuántos de esos créditos serían del banco y cuántos llegarían igual sin la llamada?»
3. (La incómoda) «Tienen un modelo que puntúa a cada cliente con 49 variables y lo promedian en 20 casillas. Ahí la lista perfecta solo llega a 34 %. ¿Por qué tiran justo la información que sirve para elegir a quién llamar?»

### 3. Hallazgos, de más a menos puntos perdidos
1. **Agrupar en 20 perfiles pone un techo bajo (−1.5).**
   - Qué vi: en 07 y en movil-evidencia, el modelo iguala a la lista perfecta (34.1/34.1 en mayo, 34.3/34.3 en agosto). Ordenar mejor los perfiles ya no gana nada: como mucho capta 1.36 veces lo que capta el azar.
   - Mi cálculo: el perfil explica cerca del 3 % de la variación entre clientes. El orden del paso 2 al 10 está empatado: P11 27.0 frente a P17 26.9, y el corte del 25 % cae en P18 25.2 frente a P01 25.1. Solo el azar de muestreo de P18 ya es de unos 1.1 puntos.
   - De P18 se llama al 42 %, pero no se dice a qué clientes.
   - Mejora: ordenar por el puntaje de cada cliente, que el LightGBM ya calcula. El dato de «recibió crédito el mes anterior» separa entre 1.9 y 10 veces. Hay que medirlo hacia adelante: entrenar con mayo–julio y probar en agosto.
2. **La regla de llamar por probabilidad es óptima, pero para un objetivo equivocado (−1).**
   - Con el mismo costo por llamada, ordenar de mayor a menor probabilidad es lo óptimo; no hace falta demostrarlo. Pero maximiza créditos en cualquier entidad.
   - No mide si la llamada cambia algo (propensión no es efecto), ni la parte que se queda el banco, ni el riesgo. `PEOR_ATRASO_RCC` y la calificación SBS existen y no se usan.
   - Además obliga a gastar toda la capacidad. Al 50 % llama a P04 (23.1 %) sin preguntar si esa llamada paga.
   - Mejora: un umbral de parada (probabilidad × valor del crédito > costo de la llamada) y un filtro de riesgo. En octubre, dejar sin llamar un 5–10 % de cada perfil para medir el efecto real de la llamada.
3. **Casi toda la ganancia sale de una regla trivial (−0.75).**
   - Cálculo con 06: excluir la columna 100 % y llamar al azar al resto capta unos 4,151 créditos. El modelo capta 4,598 y el azar puro 3,412.
   - El 62 % de la ganancia sobre el azar viene de esa regla. El título destaca el «avance de cuotas», que mueve 4 puntos; la columna 100 % mueve unos 14.
   - Mejora: mostrar esa regla simple como comparación junto al azar.
4. **La prueba de robustez con 7 escenarios no es seria (−0.75).**
   - Los 7 son envíos propios y muy parecidos entre sí: 4 son variantes del mismo centro y 3 ya perdieron en Kaggle.
   - Mide si la lista cambia al cambiar de modelo, no si aguanta otro octubre.
   - En 03 y 05 aparece el mismo «5 de 7» con veredictos opuestos (candado frente a aviso). La diferencia es 0.16 frente a 0.51 puntos, ambas por debajo del 1 % relativo, y el umbral no se dice.
   - Mejora: remuestrear los meses y los clientes de cada perfil. Mostrar la probabilidad de que cada perfil entre en el top k y la pérdida esperada en créditos.
5. **El rango de créditos está en el lugar equivocado (−0.5).**
   - «12,421–19,382» es el mínimo y el máximo de 4 meses (18.2 % y 28.4 %), no un intervalo. Se aplica a la cartera entera, no al plan.
   - El 4,598 que ve la jefa no tiene rango, aunque la guía (paso 4) promete «con rango». Debería decir unos 4,180–6,530.
   - El centro de 20 % queda por debajo de la media de los 4 meses (21.05 %). Su predicción anterior ya se equivocó 2.7 veces.
6. **Las definiciones no aguantan (−0.5).**
   - «Captado» y «crédito colocado» suenan a créditos del banco, pero el objetivo es crédito en cualquier entidad. Su propio `13-mejoras` lo prohíbe.
   - Todas las métricas se calculan con las probabilidades del propio modelo, no con lo que pasó. Prueba: en la CLI, envio-11 dice captar 34.2 %, el más alto, y es el segundo peor en Kaggle privado (0.006989).
   - El «Clientes no molestados: 42134» de la CLI no son los no llamados (51,186). Son los no llamados que el modelo cree que no iban a pedir crédito, y no se explica. Mismo problema en «paso 1 de 20» cuando el plan tiene 6 pasos.
7. **La validación no es hacia adelante (−0.25).**
   - Cada mes se predice dejando ese mes fuera, así que mayo se predice con junio–agosto, que son meses futuros. Solo agosto es una prueba real hacia adelante.
   - Esa fila falta en 07 de escritorio (la cabecera aparece debajo de las filas) y sí sale en móvil. La guía (paso 6) dice «4 meses».
8. **Controles que no cambian la decisión (−0.25).** En el panel de decidir están la tasa media, γ y los 3 finales que perdieron. Ninguno cambia el orden, y su propio `13-mejoras` decía sacarlos de esa vista.

### 4. Lo que me convence
- Las cifras cuadran al crédito: 17,062, 4,598, 13,649, 34,124 y 8,645 suman bien. La CLI coincide con la web.
- Comparan modelo, lista perfecta y azar, que es la comparación correcta.
- Usan el centro por defecto y muestran cuánto costó cada desvío. Confiesan el 2.7× y escriben «Lo que no sabemos» (propensión no es efecto, orden por cliente).
- Cada envío lleva su md5 y su commit.

### 5. Lo único que cambiaría con 1 hora
Medir la captación al 25 % en agosto ordenando por cliente, con el puntaje del LightGBM entrenado en mayo–julio, frente al 34.3 % por perfil. Si sale claramente arriba, la herramienta pasa a decidir mejor. Si no, ya tienen el dato que responde mi tercera pregunta.

No verifiqué el código ni `datos.json`. Los números de la regla trivial (unos 4,151 créditos) y del 3 % de variación explicada son cuentas mías con las tablas de las capturas, no salen del repo.


## Usuaria real: jefa de campaña

Informe final (2026-12-05T05:44:12.680Z).

### 1. ¿La usaría el lunes?
Sí, pero solo para decidir el orden de los perfiles. No me sirve para mandar la lista al contact center: en la web no hay botón para descargarla, no incluye la exclusión de quienes no quieren llamadas y la capacidad se mide en «% de cartera», no en agentes ni en días.

### 2. Mi recorrido y dónde me trabé
- **Guía:** el contador dice «3 de 6» y el título dice «2. A quién y en qué orden». Igual en «4 de 6 → 3.» y «6 de 6 → 5.». Pensé que me había saltado un paso. Aparte de eso es corta y me sirvió: con ella entendí los números ámbar y la tarjeta.
- **03-decidir:** el título y la matriz se entienden en 5 segundos. Problema grave: «Créditos que capta tu plan ≈ 4,598» y «por cada crédito colocado». El texto de arriba dice «en cualquier entidad», o sea que no son mis desembolsos. Mi jefe va a leer 4,598 desembolsos nuestros. Yo lo diría así: «≈ 4,598 clientes que pedirán un crédito en octubre (en este banco o en otro)».
- **«P18 (42 % del perfil)»:** ¿a cuál 42 % llamo? Además, la web dice 685 clientes y la terminal dice 1632 con «parte 42.0 %». No sé cuál cifra vale.
- **Sello azul:** «esta lista capta 0.16 puntos menos que la ideal». ¿Puntos de qué? Mejor: «perderías unos 20 créditos».
- **05 al 50 %:** el título dice «la lista sí depende del escenario», pero el texto dice «es la misma en 5 de 7». Se contradicen.
- **04 ajustes:** no entiendo «Centro del modelo», «envío 06, error en Kaggle 0.0042», «Finales que marcamos en Kaggle», «residuo sin el mes atípico», «mezcla de 4 formas», «ajuste de la columna 100 %» ni «Diferencia entre perfiles (γ)». Tampoco sé qué poner en «Tasa media de octubre». La caja roja («fuera del top 10… nos costó la clasificación directa») es un problema del equipo, no mío.
- **07 «Cómo lo sabemos»:**
  - Sí entendí «el orden acierta en todos los meses».
  - No entendí «ficha 500 §363 (forma 019, pliegues…)», «md5 · commit», «Público/Privado», «terna 03 + 04 + 05» ni «simulador de incertidumbre».
  - En escritorio la tabla muestra 3 meses, aunque la guía prometía 4, y los títulos de las columnas quedan abajo. En el móvil la última columna sale cortada.
- **Barra de pestañas:** en 04, 06 y 07 aparece flotando en medio y tapa texto, por ejemplo la opción «Octubre con más demanda».
- **08 3D:** bonito, pero no decido nada con él, y el perfil 5 (P06) queda tapado.
- **Terminal:** «Clientes no molestados: 42134» no cuadra con 68,248 − 17,062 = 51,186. Habría que explicar qué cuenta. «Veces sobre el azar 1.35» tampoco se entiende sin explicación.

### 3. Lo que me falta, de lo más urgente a lo menos
1. **Un botón «Descargar lista» en la web** (CSV o Excel con los filtros de cada perfil para que inteligencia comercial saque la base). Hoy solo existe `exportar` en la terminal.
2. **A quién NO llamar:** sacar a quien no dio consentimiento y a los inscritos en «Gracias… No Insista». La herramienta habla de «no molestar», pero no dice nada de cumplimiento, y esto es lo que me cuesta multas.
3. **Capacidad en agentes × llamadas por día × días hábiles, con tasa de contacto.** 17,062 clientes no son 17,062 contactos.
4. **Separar «pide crédito en cualquier entidad» de «lo coloco yo».** Necesito una conversión propia editable, aunque sea un supuesto.
5. **El criterio dentro de P18** (¿cuál 42 %?) y qué hago si se acaba la capacidad a mitad de mes.
6. **Guion por perfil.** P16, P11 y P06 tienen casi toda su deuda en otros bancos: pide a gritos una oferta de compra de deuda. La herramienta ni lo sugiere.
7. **La frase para mi gerente:** «≈ 1,200 créditos más que llamando al azar» (4,598 frente a ≈ 3,412). Esa cifra no aparece en ninguna parte.

### 4. Lo que sobra
- Los 7 escenarios con números de envío y errores de Kaggle, y los controles de γ y de tasa media en la pantalla de decisión. Que vayan a «Cómo lo sabemos» o desaparezcan.
- La caja roja de Kaggle, la tabla de md5 y commits, el «nos sobreestimamos 2.7 veces» y la historia de los finales. A mí no me importa el ranking.
- La pestaña 3D.
- Las barras de «Demanda acumulada» sin número.

### 5. Lo que más me gustó
- El título dice la conclusión y la matriz con números ámbar se entiende sin manual.
- «34 % de los créditos llamando a 17,062» y «2.7 frente a 4.0 al azar»: con eso defiendo ante Indecopi que molesto menos.
- Me da un rango (12,421–19,382) en vez de una cifra única, y admite «propensión, no efecto». Eso me da confianza en el orden. En el 4,598 como desembolsos míos no confío.
- No usa datos de clientes, el móvil se ve limpio y el modo oscuro está bien.
- **A mi gerente le mostraría** la matriz, la tarjeta «Tu campaña» y una línea: «el orden se probó en 4 meses reales».

**Duda de fondo:** la lista perfecta tampoco pasa del 34 % llamando al 25 %, y entre el 6.º perfil (25.2 %) y el 7.º (25.1 %) hay 0.1 puntos. La diferencia entre perfiles es pequeña. La herramienta debería decirlo claro.

No pude comprobar si la barra de pestañas que tapa texto en 04, 06 y 07 es un fallo real o algo de cómo se tomaron las capturas. Tampoco revisé el código ni los datos: solo las capturas, `cli.txt` y los dos documentos.

