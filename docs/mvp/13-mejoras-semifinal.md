# 13 · Mejoras del MVP para la semifinal (sáb 5 dic)

> **Nota del 5 dic (después del commit `e40528d`).** Las 3 mejoras ★ de este documento **ya están implementadas en el MVP**: el rango de créditos (★ 1), las molestias por crédito frente al azar (★ 2), la sección «Lo que predijimos y lo que pasó» (★ 3) y los niveles oficiales por mes 18.2 / 18.2 / 28.4 / 19.4 % (`mvp/escenarios.py`, `mvp/app/src/analisis.ts` y sus pruebas). Lo que **sigue pendiente** es solo esto:
>
> 1. ~~Decir **«quedamos 12.º»** en la primera línea de la vista de evidencia.~~ Hecho en el rediseño de la rama `feat/48-mvp-rediseno-editorial` (`Kaggle.tsx`; 12.º de 16 según la tabla privada, ver R16).
> 2. El **consentimiento como límite** de la capacidad (mejora 6).
> 3. La respuesta a **«¿por qué están en la semifinal siendo 12.º?»**: **la debe dar el humano**; no se inventa aquí.
>
> El resto del documento se conserva tal como se escribió el 5 dic, como diagnóstico de partida. Dos avisos sobre sus fuentes: (a) `docs/transferencia/` (post-mortem `06`, `07`, `03`) **no existe en este repo** (estaba sin commitear en otra máquina), así que las cifras que solo se apoyan en ella (el piso ≈ 0.0051, «210 y 164 de 220 ternas», `postmortem_privado.py`) **no están verificadas aquí**; lo que sí consta en el repo está en `envios/registro.md` y en [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md). (b) Los puntos «D8» y «contraste 1» de la sección «Lo del plan que ya no tiene sentido» **ya se corrigieron** en `09-decisiones.md` y `12-caso-real.md`, y `01-reto-y-modelo.md` ya dice 03 + 05 + 11 y 12 equipos.

> Investigador de producto, 5 dic. Lee el MVP de la rama `feat/48-mvp-web` (commit `9ed556a` y los cambios sin commitear de otros agentes) y el post-mortem del privado (`docs/transferencia/06`, `07`, `03`, aún sin commitear). **La rúbrica de la semifinal no está en el repo** (`evaluacion.md` y `entregables.md` todavía dicen «llega el vie 4 dic»): el diagnóstico usa lo publicado (jurados, taller de storytelling) y lo marca como inferencia. Si el humano tiene la rúbrica, se reordena con ella.

## En corto

1. Hoy el MVP es un buen tablero de propensión: matriz, lista, deslizador de capacidad y tarjetas de KPI. **Eso es lo que haría cualquier equipo.** Lo nuestro está escondido en la pestaña «Cómo lo sabemos».
2. Nuestra ventaja no es el modelo (todos los que pasaron tienen uno decente): es **saber qué parte de la decisión es segura y cuál no**, y haberlo pagado caro en Kaggle.
3. Las 3 mejoras ★ ponen eso en la primera pantalla: **«a quién» no cambia, «cuántos» es un rango; cada crédito cuesta un tercio menos de molestias; y lo que predijimos frente a lo que pasó.** Suman ~5 horas.

## 1. Diagnóstico

### Frente a lo que mira el jurado (criterios inferidos; la rúbrica real falta)

| Criterio (fuente) | Qué tiene hoy el MVP | ¿Igual que cualquiera? |
|---|---|---|
| Problema → Solución → Impacto; «el insight, no el dato» (taller, `storytelling.md`) | Título-pregunta «¿A quién llamamos primero?»; la matriz no dice su conclusión | Sí. El insight (la demanda está en quien tiene su deuda en otros bancos) no aparece |
| Título = conclusión, un acento, KPI en 3 s, nada de 3D (taller, diap. 11–12) | KPI claros; relieve 3D en construcción como pestaña | En parte. El 3D no debe ir a las diapositivas |
| Riesgo y cumplimiento (Mogollón) | Solo el KPI «no molestados»; consentimiento sin construir | Sí: nadie lo tiene, pero nosotros tampoco aún |
| Auditoría y reproducibilidad (Arias) | md5, commit, reproduce los envíos con error ≤ 1e-6 (`exportar.py`) | **No: esto es nuestro.** Pero está en la 3.ª pestaña |
| Rigor y eficiencia (Galván) | Núcleo en Rust con 5 pruebas (`crates/nucleo`) | Distinto, pero no se ve en una diapositiva |
| Calibración y estabilidad entre meses (Zevallos) | Solo agosto (34.3 %); los otros 3 meses no se muestran | Casi igual que una curva de ganancia cualquiera |

### Frente a los otros equipos (`03-mercado-y-competencia.md`)

- Lo esperable: barras o matriz por perfil, curva de ganancia, un deslizador y quizá un chatbot. **Nuestra vista «Decidir» es eso mismo**, con mejor factura.
- Ellos también pasaron por el privado: muchos tendrán un MAE parecido al nuestro. Competir por «mejor modelo» ya no nos separa.
- Lo que nadie más tiene: 12 envíos con público, privado, predicción registrada antes y commit; y la prueba de que el orden de perfiles no depende del escenario.

### Frente a Lucía, la jefa de campaña (`02-publico-y-jurado.md`)

- Pide «cuánto podría fallar esa cifra»: el MVP da un solo número de créditos, sin rango.
- Le mostramos jerga: `envio-06 · centro`, «Contraste entre perfiles (γ)». El propio `02` dice que γ no va en la vista principal.
- Puede mover el nivel y γ a mano: es la misma tentación de «cubrirse» que nos sacó de la clasificación.

### Lo del plan que ya no tiene sentido tras el privado

- **`12-caso-real.md`, contraste 1** («si el privado cae dentro de la banda, la incertidumbre es honesta»): no cayó. La terna registrada (03 + 04 + 05) sacó 0.005212, **por debajo** del p05 de 0.0056. Nuestra propia regla del 3 dic dice que entonces el ABC «no describía bien octubre» (`envios/registro.md`, commit `efa0020`, 3 dic 11:48). Se cuenta así, no al revés.
- **`09-decisiones.md`, D8** dice que el 06 por defecto «se fijó antes de ver el privado». Git no lo respalda: los commits `f3b9d7e` y `8c35b23` son del 4 dic 23:58, después de las 19:00. Lo que sí está probado: el 06 existe como «el centro del modelo» desde el 3 dic 21:15 (tag `envio-06`, `892ac37`). **Corregir D8 antes de que un jurado de auditoría lo encuentre.**
- **Bandas con los sorteos del ABC** (D-2 en `04`, M3 en `09`, `banda` en el MCP de `11`): el ABC infló el error 2.7× (`transferencia/06`). No usarlo para ninguna banda.
- **Escenarios 03, 05 y 11 como botones de decisión** y `comparar_escenarios (03, 04, 05)` en el MCP: hoy sabemos que son los desvíos que perdieron. Van a la evidencia, no a la decisión.
- **Guion, diapositiva 4** («elegimos 3 finales que cubren los escenarios»): ya no es una virtud, es el error. `01-reto-y-modelo.md` aún dice finales 03 + 04 + 05 y «8 equipos» (fueron 12).
- La tabla de nivel por mes en `Evidencia.tsx` pondera con los clientes de octubre y da 18.4 / 18.4 / 28.6 / 19.5 %. Las cifras oficiales son 18.2 / 18.2 / 28.4 / 19.4 % (`cierre-kaggle.md`). Unificar.

## 2. Mejoras, de más a menos impacto por hora

| # | Mejora | Impacto | Horas | Hoy |
|---|---|---|---|---|
| 1 | «A quién» es seguro, «cuántos» es un rango | Muy alto | 2–2.5 | ★ |
| 2 | KPI «molestias por crédito colocado» | Alto | 1–1.5 | ★ |
| 3 | «Lo que predijimos y lo que pasó» + costo de alejarse del centro | Alto | 1.5 | ★ |
| 4 | Títulos que son conclusiones (columna 100 y la carrera) | Medio | 0.5 | si sobra |
| 5 | Banda por perfil (IC 90 % sin el ABC) | Medio | 2 | después |
| 6 | Consentimiento como límite de la capacidad | Medio | 1.5 | final |
| 7 | Reajuste en la primera semana de campaña | Alto, más riesgo | 3–4 | final |
| 8 | Orden por cliente dentro del perfil | Incierto | 2–3 solo medir | no |

**★ 1 · «A quién» es seguro, «cuántos» es un rango.** La pantalla se parte en dos: arriba, «Esta lista es la misma en 6 de 7 escenarios» con el orden; abajo, «Créditos esperados: ~13 650 (si el mes sale como mayo–agosto: 12 400 a 19 400)», calculado con los niveles reales 18.2 % y 28.4 % × 68 248 clientes. Se quitan de la vista principal los botones `envio-XX` y el deslizador de γ.
- *Hallazgo:* el orden llega a ≤ 0.4 puntos del perfecto en los 4 meses, julio incluido (ficha 500 §363); el nivel no se predice (hallazgo 6, ficha 200, R18). Cálculo de este documento con `datos.json`: con 06, 03, 05, 07, 08 y 10 el top 5 es idéntico (P16, P11, P17, P12, P06), y equivocarse de escenario cuesta 0 puntos de captación al 25 %. Solo el 11 cambia: mete a P01 en el 4.º puesto y la diferencia es 0.16 puntos.
- *Por qué no sale de un prompt genérico:* un prompt genérico predice un número y le pone un intervalo. Nosotros sabemos, por haberlo medido y perdido, que la lista es robusta y el nivel no.
- *El jurado en 10 s:* dos cajas, una con candado («no cambia») y otra con rango.
- *Archivos:* `vistas/decision/Panel.tsx`, `Lista.tsx`, `campana.ts` (llamar a `tasas` con los niveles de cada mes); niveles oficiales y la tabla de 4 meses de la ficha 500 en `mvp/escenarios.py` / `exportar.py` y `datos.ts`. Una prueba en `crates/nucleo/src/lib.rs`: el orden no cambia con el nivel ni con γ mientras no se recorte a 1 (es una propiedad demostrable, buena para Galván).

**★ 2 · Molestias por crédito colocado.** Cambia «51 000 clientes no molestados» (crece solo con llamar menos, y un jurado de impacto lo nota) por «Por cada crédito, 2.8 llamadas a quien no lo quería; al azar, 4.2».
- *Hallazgo:* derivado aquí de la ficha 500 §363 (captación al 25 %) y de los niveles de `cierre-kaggle.md`. En los 4 meses, el modelo pide entre 30 % y 35 % menos molestias por crédito que el azar: mayo 3.0 vs 4.5, junio 3.1 vs 4.5, julio 1.6 vs 2.5, agosto 2.8 vs 4.2. **Pendiente de que el revisor lo confirme.**
- *Por qué no es genérico:* une el «sin molestar» del enunciado con el riesgo de Indecopi en una sola cifra que la jefa de campaña y el jurado de cumplimiento entienden igual.
- *El jurado en 10 s:* una tarjeta con dos cifras, la nuestra en acento y el azar en gris.
- *Archivos:* campo nuevo en `Plan` de `crates/nucleo/src/lib.rs` con su prueba (así la CLI y el MCP dan la misma cifra; si regenerar el WASM no alcanza hoy, se calcula en `campana.ts` con un comentario `shortcut:`), `Panel.tsx` y la tabla de 4 meses en `Evidencia.tsx`.

**★ 3 · Lo que predijimos y lo que pasó.** La vista `Kaggle.tsx` ya muestra público y privado. Le faltan tres cosas: decir **«quedamos 12.º»** en la primera línea; mostrar la predicción registrada antes de cada envío (06: 0.0115 predicho, 0.0042 real) junto a la regla del 3 dic que se disparó; y, en la vista de decisión, un aviso cuando el usuario se aleja del centro: «En Kaggle, subir el nivel 2.5 % costó +0.0038 y bajar el contraste a 0.90 costó +0.0013».
- *Hallazgo:* `envios/registro.md` (predicciones y regla con fecha), `transferencia/06` y `07`; costos = privado de 05 y 03 menos el de 06.
- *Por qué no es genérico:* ningún prompt inventa un fracaso propio y documentado. Convierte la derrota en la regla del producto: **el centro por defecto y cada desvío con su precio**.
- *El jurado en 10 s:* «Predijimos 0.0115, fue 0.0042: nos sobreestimamos 2.7× y por eso la app ya no se cubre».
- *Archivos:* `vistas/evidencia/Kaggle.tsx`, `Panel.tsx` (aviso), `mvp/escenarios.py` (predicción registrada por envío, que ya está en `registro.md`), `datos.ts`.

**4 · Títulos que son conclusiones.** Matriz: «Quien tiene casi toda su deuda en otros bancos pide el doble: si no lo llamas tú, lo llama otro». Columna 100: «Ya son tus clientes: 30.8 % de la cartera y solo 15.8 % de la demanda» (hallazgo 3, ficha 500 §362). La lectura de «la carrera» es del equipo: validarla con un mentor de banca. Archivos: `Matriz.tsx`, `App.tsx`, `Lista.tsx`.

**5 · Banda por perfil.** IC 90 % con azar binomial más el término episódico τ = 0.05 (ficha 500 §361), que cubrió el 85–100 % de los perfiles en 4 meses con el nivel real. Muestra que los perfiles chicos (1 498 clientes frente a 6 296) son más ruidosos: es la misma razón por la que el público de 6 perfiles engañó. **Sin el ABC.** Archivos: función `banda` en `lib.rs` con prueba, `Lista.tsx`.

**6 · Consentimiento como límite.** Control «% de la cartera con consentimiento vigente»: la capacidad solo se gasta en ellos y la tarjeta dice «llamadas sin consentimiento: 0 por diseño». Indecopi multó a 3 bancos por más de S/ 3 millones y revisa ~7 millones de audios con IA (`10-fuentes.md`). Para la semifinal basta una diapositiva para Mogollón; el registro encadenado va en la CLI (`crates/campana`, en construcción: no prometerlo hasta que corra).

**7 · Reajuste en la primera semana.** Entrada: llamados y créditos de los primeros días. Salida: nivel reestimado y meta de créditos nueva, con la regla escrita antes: **la lista solo cambia si un perfil sale de su IC 90 %**. Es la lección de «el público engañó» hecha producto: una muestra chica no reordena la lista; solo ajusta el «cuánto». Es la mejor idea para la final, pero no cabe hoy sin riesgo.

**8 · Orden por cliente.** D4 está tomada, pero M1 sigue sin medir y el `LAG1` del panel varía de ×1.9 a ×10 según el mes (ficha 018). Medir primero; nunca mostrar clientes reales.

## 3. Ideas que se descartan

- **Chatbot o IA local (Qwen3, D6):** no agrega una decisión nueva, puede citar cifras falsas y su candado cuesta horas. A lo sumo, en la final.
- **Relieve 3D como gráfico principal:** el taller prohíbe 3D en lo que decide. Se queda como pestaña de exploración y fuera de las diapositivas.
- **Tauri, CLI y MCP como protagonistas de la semifinal:** la semifinal es «solo diapositivas sobre el modelo». Una línea («un núcleo, las mismas cifras en web, escritorio y agentes») basta para Galván; el resto, para la final (Silvonio y Omar F.).
- **Soles, ROI o «desembolsos del banco»:** `TARGET` es crédito en cualquier entidad y no tenemos ticket ni costo por llamada verificados.
- **Predecir el nivel del mes con IA:** 9 métodos publicados fallan julio por 7 a 11 puntos (ficha 200, R18).
- **Bandas, simulaciones o «Monte Carlo» de moda con el ABC:** se equivocó 2.7×.
- **Uplift, SHAP por cliente, login y roles, tiempo real:** sin datos que los sostengan o sin valor para Lucía hoy.
- **El retiro de AFP como causa:** hipótesis hasta leer el recuadro 8 del BCRP (`12-caso-real.md`).

## 4. Cifras

### Se pueden decir

| Cifra | Valor | Fuente |
|---|---|---|
| Privado del centro (06), no marcado | 0.004181; 1.º del reto: 0.004308 | `registro.md` (resultado privado) |
| Nuestro puesto con los finales 03 + 05 + 11 | 12.º, 0.005530; corte del 10.º: 0.005250 | `registro.md`, `transferencia/06` |
| Ternas posibles que clasificaban / ganaban | 210 y 164 de 220 | `modelo/experimentos/postmortem_privado.py` (sin commitear) |
| Error predicho frente al real (06) | 0.0115 vs 0.0042: 2.7× | `registro.md`, mismo script |
| Lista al 25 % de clientes, 4 meses sin verlos | 33.2–34.3 % de la demanda; perfecto a ≤ 0.4 puntos; Spearman 0.90–0.98 | ficha 500 §363 |
| Top 5 de octubre | P16, P11, P17, P12, P06; igual en 6 de 7 escenarios | ficha 500 §362; cálculo de este documento |
| Columna 100 | 30.8 % de los clientes, 15.8 % de la demanda | ficha 500 §362 |
| IC 90 % por perfil | Cubrió el 85–100 % con el nivel real | ficha 500 §361 |
| Nivel por mes | 18.2 / 18.2 / 28.4 / 19.4 %; octubre ≈ 20.0 % | `cierre-kaggle.md`, ficha 002 |
| Clientes enlazables mes a mes | ~80 % (79.7–81.0 %) | ficha 018 |
| Molestias por crédito, modelo vs azar | 2.8 vs 4.2 (agosto); 30–35 % menos en 4 meses | derivado aquí (ver ★ 2); **pendiente de revisión** |
| Multas de Indecopi | S/ 1 537 250, 1 116 280 y 411 840 (primera instancia) | `10-fuentes.md` |

### No se pueden decir

- «Ganamos Kaggle» o «somos 1.º». El 06 habría sido 1.º, pero no lo marcamos.
- «El 06 por defecto se fijó antes del privado» (ver D8).
- «Nuestra predicción del error acertó» o cualquier banda que salga del ABC.
- «Llegamos al piso de azar»: el 06 sacó 0.0042, por debajo del piso estimado de ≈ 0.0051 (`transferencia/06`). Fue el piso lo que estaba mal estimado.
- Que los 3 líderes del público «sondearon» el ranking: es inferencia.
- Orden por cliente, ahorro en soles, causalidad o efecto del retiro de AFP.
- Un banco con nombre propio: se habla de «varios bancos» (jurado de BBVA en la final, `pitch/03`).

## 5. Preguntas difíciles y cómo responde el MVP

| Pregunta | Respuesta |
|---|---|
| «Si quedaron 12.º, ¿por qué están en la semifinal?» | **No está en el repo.** El humano debe dar la razón exacta antes de entrar; nadie improvisa esta respuesta |
| «¿Eligieron el 06 después de ver el resultado?» | El 06 es el centro del modelo desde el 3 dic 21:15 (tag `envio-06`). La app lo puso por defecto esa noche, ya con el privado publicado; lo decimos tal cual |
| «Su predicción falló 2.7×: ¿por qué creerles?» | Porque lo dijimos antes: la regla del 3 dic se disparó y la mostramos (★ 3). Las bandas de la app no usan ese simulador (★ 1, mejora 5) |
| «¿Y si octubre es como julio?» | La lista no cambia: en julio captó 33.5 % frente a 33.9 % del perfecto. Cambia la cifra de créditos, que ya se muestra como rango (★ 1) |
| «Su mejor público fue de lo peor en privado» | Es el 11. Por eso la app no lo usa por defecto: público solo si la validación local también lo respalda (`transferencia/07`) |
| «¿Llamar causa el crédito?» | No lo sabemos: es propensión. El siguiente paso es un A/B por perfil (`04`) |
| «¿Por qué no ordenan por cliente?» | Por perfil ya estamos a ≤ 0.4 puntos del orden perfecto; por cliente no lo hemos medido y no lo prometemos |
| «¿Cómo prueban el consentimiento?» | Hoy, como un límite de la capacidad (mejora 6). El registro con hash está en construcción en la CLI |

## Pendiente y decisiones del humano

1. Pegar la rúbrica de la semifinal en `evaluacion.md` y reordenar este archivo con ella.
2. Dar la respuesta oficial a «¿cómo pasaron siendo 12.º?».
3. ~~Corregir D8 en `09-decisiones.md` y el contraste 1 de `12-caso-real.md`~~ Hecho el 5 dic.
4. Aprobar las 3 ★ y quién las construye; pedir al revisor que confirme la cifra de molestias por crédito.
