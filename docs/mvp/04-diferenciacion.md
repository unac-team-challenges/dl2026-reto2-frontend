# 04 · Qué destaca nuestro MVP

## Propuesta de valor (una frase)

**"Dinos cuántas llamadas puedes hacer y te decimos a quién llamar primero, cuántos créditos esperar, cuánto podría fallar esa cifra y a cuántos clientes no molestas."**

## La idea ganadora en 5 líneas

1. **Problema real y local:** la demanda de consumo crece 8 % al año, cada cliente tiene más ofertas y llamar sin permiso ya costó más de S/ 3 millones en multas a 3 bancos ([`03`](03-mercado-y-competencia.md)).
2. **Decide, no solo predice:** pide la capacidad de llamadas y devuelve el orden, los desembolsos esperados y los clientes no molestados.
3. **Honesto con lo que no se sabe:** muestra la banda de octubre por perfil y para el total. Ningún competidor la muestra ([`03`](03-mercado-y-competencia.md), matriz).
4. **Probado en el pasado:** en agosto, que el modelo no vio, el 25 % de los clientes elegidos concentró el 34.3 % de los desembolsos, igual que el orden perfecto (ficha 500).
5. **Hecho para una laptop:** funciona sin internet, cuesta cero y cada cifra se regenera con el mismo md5.

## Diferenciadores, con su evidencia

| # | Diferenciador | Evidencia que ya existe | Qué falta construir |
|---|---|---|---|
| D-1 | Plan con capacidad: orden, parte del último perfil y desembolsos esperados | `plan()` en `mvp/generar.py`, ya probado contra los 3 finales | Pasar el cálculo al núcleo del MVP nuevo (o mantenerlo) |
| D-2 | Incertidumbre visible por perfil y total | Intervalos por perfil (ficha 500) y sorteos del posterior (R08) | Exportar cuantiles agregados a `datos.json`; banda en la vista |
| D-3 | "No molestar" medido: clientes no llamados que no iban a pedir crédito | Tasas por perfil × clientes | Fórmula y KPI. Es un cálculo nuevo, así que necesita prueba |
| D-4 | Cumplimiento: solo se llama a quien dio consentimiento | Nada: los datos no traen consentimiento | Control "% con consentimiento" como supuesto editable, con el aviso de Indecopi |
| D-5 | Backtest por mes: "así le habría ido" | Curvas de mayo a agosto (ficha 500 §363) | Vista de la curva modelo vs azar vs orden perfecto |
| D-6 | El insight de negocio: la demanda está en quien tiene su deuda en otros bancos | Top 5 y columna 100 (ficha 500 §362) | Título-conclusión en la matriz |
| D-7 | Reproducible y auditable | `regenerar`, `.json` y md5 (ficha 500 §344) | Mostrar el md5 y el commit en "cómo lo sabemos" |
| D-8 | Visual que se recuerda: la matriz como un relieve 3D que se anima de mayo a octubre | Tasas por mes de cada perfil (hallazgos 3–5) | Vista 3D de exploración, con la regla de [`05-stack.md`](05-stack.md) |

## Brechas frente a la competencia, con prioridad

P0 entra seguro. P1 entra solo si P0 funciona. P2 queda como "siguiente paso" en el pitch.

| Prioridad | Brecha | Por qué |
|---|---|---|
| P0 | D-1, D-2, D-5, D-6 | Son la decisión y su respaldo. Ya hay datos verificados |
| P0 | Prueba automática del núcleo contra `envio-03/04/05` (máx \|Δ\| ≤ 1e-6, como hoy) | Protege la demo en vivo |
| P1 | D-3 "no molestar" y D-4 consentimiento | Conectan con el riesgo (semifinal) y con la noticia (final) |
| P1 | D-8 relieve 3D animado | Impacto visual. Si falla, la 2D basta |
| P1 | Orden **por cliente** dentro de cada perfil (decisión D4) | El orden por perfil ya está a ≤ 0.4 puntos del perfecto: **su techo es bajo** (34 % con el 25 %). Ordenar clientes puede superar ese techo. **Sin medir** |
| P2 | *Uplift* con un A/B: llamar a la mitad de cada perfil y medir la diferencia | Responde "¿llamar causa el crédito?" (jurado del Banco Mundial). Hoy no hay datos |
| P2 | Asistente que explica el plan en lenguaje natural | Solo con plantilla fija o con un "candado" que impida citar cifras inventadas (patrón de la Cajathon) |

## Lo que NO prometemos

- **No es *uplift*.** Predecimos quién pedirá un crédito en cualquier entidad, no quién lo pedirá *porque* lo llamamos.
- **No predecimos el nivel del mes desde las variables** (hallazgo 6). El MVP lo trata como un escenario que el usuario elige y lo dice.
- **No hay soles sin supuestos visibles.** Si se muestra un monto, el ticket promedio y el costo por llamada son controles editables con su fuente.
