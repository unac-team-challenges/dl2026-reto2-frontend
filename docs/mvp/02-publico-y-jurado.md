# 02 · Para quién es el MVP y quién lo juzga

## Usuario objetivo

| Rol | Qué necesita decidir | Qué le duele hoy | Cómo mide el éxito |
|---|---|---|---|
| **Primario: jefa o jefe de campaña de crédito de consumo** (banco o caja) | A qué perfiles llamar, en qué orden y hasta dónde le alcanza la capacidad del contact center | Llamar a todos gasta llamadas, molesta a clientes y expone a multas de Indecopi | Desembolsos por llamada; clientes no molestados; campaña sin sanciones |
| Analista de riesgos o de inteligencia comercial | Preparar la lista y defenderla ante el comité | Le piden una cifra sin decir cuánto puede fallar | Calibración, estabilidad entre meses, trazabilidad |
| Jefe del contact center | Cuántos agentes y cuántas llamadas por día | Listas que no respetan su capacidad | Llamadas útiles por agente |
| Cumplimiento (legal) | Que solo se llame a quien dio consentimiento | Multas por llamadas comerciales sin permiso | Cero llamadas a quien no dio permiso o pidió no ser llamado |

**Persona de trabajo** (ficticia, solo para diseñar): *Lucía, jefa de campaña.* Tiene 68 000 clientes y capacidad para llamar a 17 000 este mes. Quiere saber a quién llamar primero, cuántos desembolsos puede esperar y cuánto podría fallar esa cifra. Necesita poder decirlo en una frase al comité.

El tamaño de la cartera coincide con el corte de prueba: 68 248 clientes ([`datos.md`](../reto-2/datos.md)). La capacidad de llamadas es un supuesto de diseño.

## Quién juzga (dato publicado) y qué mira (inferencia)

Jurados de [`evaluacion.md`](../evento/evaluacion.md). La columna "qué debe ver en el MVP" es criterio del equipo.

| Fase | Jurado | Perfil | Qué debe ver en el MVP |
|---|---|---|---|
| Semifinal | Raúl Mogollón | Riesgos y cumplimiento, Asbanc | Uso responsable de datos, consentimiento, límites del modelo |
| Semifinal | Maria Emilia Arias Condori | Ciencia de datos e IA en auditoría | Validación sin fuga, trazabilidad, reproducibilidad |
| Semifinal | Victor Racsó Galván Oyola | Programación competitiva, Data Science | Rigor: incertidumbre medida, código limpio, cálculo eficiente |
| Semifinal | Miguel Antonio Zevallos Castillo | Riesgo de crédito | Calibración por segmento, estabilidad entre meses |
| Gran Final | Luis Eduardo San Martin | Data Science, Banco Mundial; evaluación de impacto | Impacto medido contra una línea base y causalidad honesta (propensión ≠ *uplift*) |
| Gran Final | Ana Silvonio | Gerente de IA y Data, Indra | Producto usable, IA aplicada a una decisión real, escala |
| Gran Final | Omar F. | Ingeniero sénior en BBVA Perú, ex-CTO | Arquitectura, rendimiento, que funcione de verdad en vivo |

**Lectura:** la semifinal premia el **rigor y el riesgo**. La final premia el **impacto y el producto**. El MVP tiene que servir a los dos sin cambiar de pantalla: decisión arriba, evidencia un clic abajo.

## Cómo se gana (lo que se sabe y lo que se infiere)

| Señal | Fuente | Qué implica para el MVP |
|---|---|---|
| Hilo Problema → Solución → Impacto; "busca el insight, no el dato" | Taller de storytelling ([`storytelling.md`](../evento/storytelling.md)) | La primera pantalla responde "¿a quién llamo?", no "¿cuál es el MAE?" |
| **Nada de tortas ni gráficos 3D**; un solo color de acento; el título dice la conclusión | Taller, diapositiva 11 | El 3D no puede ser la vista de decisión. Ver la política de 3D en [`05-stack.md`](05-stack.md) |
| KPI legible en 3 segundos | Taller, diapositiva 12 | Tarjetas blancas: cifra grande y variación con color |
| Ganadores del Datathon de Illinois 2026: entender los datos a fondo, storytelling y simplicidad; ganaron sin IA | [Illinois ODSR](https://odsr.illinois.edu/2026-datathon-winners-predict-call-center-activity-with-no-ai/) | La sofisticación no gana sola; gana la claridad con rigor |
| Hay que hacer un MVP; la fase inicial es solo con diapositivas | Administrador, jue 3 dic | El MVP es para la final; la semifinal no debe depender de la demo |
| Los finalistas propios (VigíaCallao, BlueTalk) tenían un producto que funciona sin conexión y una consola para el operador | READMEs de esos repos | Patrón propio que ya funcionó: algo que corre en vivo para un operador concreto |

## Lo que el público NO debe ver

- Jerga del ABC, del factor de Bayes o de γ en la vista principal. Va en "cómo lo sabemos", con lenguaje de riesgo.
- Cifras sin fuente o "impacto" en soles inventado. Si se muestran soles, cada supuesto queda visible y editable.
- Datos de clientes. Solo agregados por perfil.
