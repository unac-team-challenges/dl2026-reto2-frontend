# 03 · Mercado y competencia

Consulta del 3 dic 2026, solo con páginas públicas y sin datos del equipo en las búsquedas. Las URLs están en [`10-fuentes.md`](10-fuentes.md). Las cifras de proveedores son de su propio marketing, no auditorías.

## Contexto del mercado en Perú

| Dato | Valor | Fuente |
|---|---|---|
| Crecimiento del crédito de consumo | +8.0 % anual a marzo 2026; saldo S/ 109 564 millones | BCRP, nota 30-2026; SBS (IESF) |
| Qué lo impulsa | Préstamos digitales de bajo monto; los préstamos por billeteras se multiplicaron más de 22 veces entre 2023 y 2025 | SBS vía El Comercio y El Peruano |
| Morosidad de consumo | 6.2 %, en niveles de antes de la pandemia | Infobae (jun 2026) |
| Cuota sobre ingreso | 25.8 % en 2025, el más bajo desde 2018 | El Peruano (SBS) |
| **Multas por llamadas comerciales sin consentimiento** (Código del Consumidor, art. 58.1 e) | BBVA S/ 1 537 250; Scotiabank S/ 1 116 280; Interbank S/ 411 840. Hay procesos abiertos contra BCP, Santander y otros. Son de primera instancia | El Peruano, Andina, Gestión, Perú Retail |
| Competencia por el cliente | Fintechs y billeteras ganan crédito digital; Experian compró Sentinel Perú | La República (Colombia), Infobae |

**Lectura:** la demanda crece y hay más competidores para cada cliente. **Llamar sin criterio sale caro en dinero y en reputación.** Esto es exactamente el "no molestar" del enunciado.

## Mapa de competencia

| Categoría | Quién | Qué hace bien | Qué no cubre (nuestro hueco) |
|---|---|---|---|
| Suites de decisión empresarial | Pega Customer Decision Hub; SAS Customer Intelligence 360; Salesforce (Marketing Cloud Personalization) | "Next best action" en tiempo real y en todos los canales. Pega dice decidir en ≤ 220 ms. SAS destaca gobierno y explicabilidad | Caras y lentas: mínimo de US$ 5 000 al mes en la nube de Pega e implementaciones de meses (comparativa de terceros). La incertidumbre no se ve. Asumen datos de respuesta a campañas que este banco no tiene |
| Burós y analítica de crédito en Perú | Equifax Perú; Experian (con Sentinel) | Scores con más de 1 600 atributos y ML explicable para originación y segmentación (sin atribución clara en la nota) | Venden puntajes de riesgo, no un plan de llamadas con capacidad ni con cumplimiento |
| *Open finance* en LatAm | Belvo (con FICO; Banco Plata en México) | Originación y cobranza con datos bancarios del cliente | Sirve para evaluar una solicitud, no para priorizar una campaña. Poca presencia en Perú (no verificado) |
| Código abierto y académico | Notebooks de *gain* y *lift* (modelplotpy, avikumart); apps de Streamlit (McGill "fourchetteurs", calgary-propensity-scoring); librerías de *uplift* (causalml, scikit-uplift) | Curvas de ganancia y *lift*; puntaje por cliente | Son demos de un modelo, no una decisión. No calibran por segmento, no muestran incertidumbre y no tienen cumplimiento. Estética genérica |
| Hackathons y datathons | Illinois 2026 (ganó la simplicidad, sin IA); DATAFEST de BCP y ESAN; Datalab de Compartamos y UNALM; nuestros propios finalistas (VigíaCallao, BlueTalk) | Storytelling, un problema real, un producto que corre en vivo | No encontramos un ganador público con un plan de campaña de crédito calibrado por segmento |
| **Competencia directa: otros equipos del Reto 2** | 12 equipos en la tabla pública al 4 dic, 13:12 (a 3 dic eran 8; los 2 primeros de entonces tenían 0.007587 y 0.007816). El privado ya se publicó: pasaron los 10 primeros (corte 0.005250, 1.º 0.004308) y quedamos 12.º con 0.005530 ([`registro.md`](../../envios/registro.md)) | Algunos tienen mejor MAE público (6 perfiles, ruidoso) | Esperable (inferencia): diapositivas más un tablero de Streamlit o Power BI con barras por perfil. El MAE privado se publicó el vie 4 dic a las 7:00 pm |

## Matriz de capacidades

✔ = lo tiene · ◐ = parcial · ✘ = no tiene. La fila "Nosotros" es la **propuesta**, no lo que ya existe.

| Capacidad | Suites (Pega/SAS) | Burós | Notebooks/Streamlit | Otros equipos (inferido) | Nosotros (propuesta) |
|---|---|---|---|---|---|
| Orden de prioridad por segmento | ✔ | ◐ | ✔ | ✔ | ✔ |
| Tasa calibrada (no solo orden) | ◐ | ◐ | ✘ | ◐ | ✔ |
| Incertidumbre visible (banda por perfil y total) | ✘ | ✘ | ✘ | ✘ | ✔ |
| Plan según capacidad de llamadas | ✔ | ✘ | ✘ | ◐ | ✔ |
| Cumplimiento: solo consentidos, no molestar | ✔ | ✘ | ✘ | ✘ | ✔ |
| Backtest: "así le habría ido en agosto" | ◐ | ✘ | ◐ | ◐ | ✔ |
| Reproducible al bit (md5, commit) | ✘ | ✘ | ✘ | ✘ | ✔ |
| Funciona sin internet, costo cero | ✘ | ✘ | ◐ | ◐ | ✔ |
| *Uplift* causal | ✔ (con datos de respuesta) | ✘ | ◐ | ✘ | ✘. Se declara como el siguiente paso |

## Qué tomamos de cada uno

| De | Idea | Cómo entra en el MVP |
|---|---|---|
| Pega y SAS | "Next best action" con reglas de elegibilidad | Filtro de consentimiento antes del orden de prioridad |
| SAS | Explicabilidad y gobierno del modelo | Panel "cómo lo sabemos": validación, backtest y md5 |
| Burós | Bandas de riesgo con acción asociada | Bandas por perfil (llamar ya / llamar si hay capacidad / no llamar) |
| Notebooks de *gain* | Curva de ganancia acumulada | Curva modelo vs azar vs orden perfecto (agosto) |
| Literatura de *uplift* | Los clientes "no molestar" | Explicación honesta: sin grupo de control no hay *uplift*; se propone un A/B |
| Illinois 2026 | Simplicidad y storytelling | Una pantalla, una decisión, una frase |
| Cajathon (repo propio) | Investigación modular, ADR de stack, plan B por pieza | Mismo formato que estos `.md` |
