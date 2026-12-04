# MVP: investigación y propuesta

> **Estado: propuesta para revisión del humano. Nada de esto está aprobado.** Issue #40 · 3 dic 2026.
> Las decisiones que le tocan al humano están en [`09-decisiones.md`](09-decisiones.md). Ningún agente las da por tomadas.

## En corto

1. **El reto pide decidir, no solo predecir:** a qué perfiles de clientes llamar primero en la campaña de crédito de consumo, sin molestar a quienes no les interesa.
2. **Nuestro modelo ordena los 20 perfiles casi como el orden perfecto.** En 4 meses de prueba queda a 0.4 puntos o menos del orden perfecto. Su límite está en el nivel del mes y en el azar de octubre, que nadie puede predecir.
3. **El hueco del mercado:** las suites de decisión (Pega, SAS, Salesforce) cuestan miles de dólares al mes y tardan meses en implementarse. Los notebooks abiertos solo muestran curvas. Ninguno muestra la incertidumbre ni el costo legal de llamar a quien no dio permiso. En Perú, Indecopi multó a BBVA con S/ 1.54 millones y a Scotiabank con S/ 1.12 millones por esas llamadas.
4. **Nuestra diferencia:** un plan de llamadas que dice cuánto se gana, cuánto podría fallar y a cuántos clientes no se molesta. Funciona sin internet, cuesta cero y es reproducible de punta a punta.
5. **El stack propuesto es web estática y rápida:** TypeScript con Vite y React, three.js para la vista 3D y Plot para la 2D. Rust compilado a WebAssembly solo entra si una medición lo justifica, y Tauri 2 queda como app de escritorio de respaldo.

## Módulos

Cada archivo cabe en una lectura. Abre solo el que necesites.

| Archivo | Responde |
|---|---|
| [`01-reto-y-modelo.md`](01-reto-y-modelo.md) | ¿Qué se pidió? ¿Qué hace el modelo, en simple? ¿Qué cifras se pueden decir? |
| [`02-publico-y-jurado.md`](02-publico-y-jurado.md) | ¿Para quién es el MVP? ¿Quién lo juzga y qué mira cada jurado? |
| [`03-mercado-y-competencia.md`](03-mercado-y-competencia.md) | ¿Quién más resuelve esto (comerciales, Perú, open source, hackathons, otros equipos)? |
| [`04-diferenciacion.md`](04-diferenciacion.md) | ¿Qué nos destaca? ¿Qué brechas cerrar y en qué orden? |
| [`05-stack.md`](05-stack.md) | Stack propuesto, versiones, alternativas y por qué no Streamlit |
| [`06-arquitectura.md`](06-arquitectura.md) | Piezas, flujo de datos, contrato `datos.json` y carpetas |
| [`07-buenas-practicas.md`](07-buenas-practicas.md) | Método de trabajo, pruebas, rendimiento, accesibilidad, privacidad y reglas visuales |
| [`08-despliegue.md`](08-despliegue.md) | Sábado sin internet, plan B de escritorio y publicación después del cierre |
| [`09-decisiones.md`](09-decisiones.md) | Lo que decide el humano y lo que falta medir |
| [`10-fuentes.md`](10-fuentes.md) | Fuentes externas con fecha de consulta |

## Reglas para quien lea o edite

- Cada cifra lleva su fuente: una ficha del repo o una URL de [`10-fuentes.md`](10-fuentes.md). Lo no verificado lo dice.
- Las cifras del modelo salen de las fichas del repo. Si una ficha cambia, manda la ficha.
- Los datos de la competencia no van a git ni a servicios externos. El MVP solo usa agregados por perfil (ficha 700).
- Base previa: la ficha [`700-mvp.md`](../investigacion/experimentos/700-mvp.md) y `mvp/generar.py`, una página estática ya probada. Esta propuesta parte de ahí y no la reemplaza sin decisión.
