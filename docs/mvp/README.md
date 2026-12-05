# MVP: investigación y propuesta

> **Estado: propuesta.** Issue #40 · 3 dic 2026. **4 dic:** el humano tomó D1, D3, D4, D6 y D7; D2 y D5 siguen abiertas ([`09-decisiones.md`](09-decisiones.md)).
> Las decisiones que le tocan al humano están en [`09-decisiones.md`](09-decisiones.md). Ningún agente las da por tomadas.

## En corto

1. **El reto pide decidir, no solo predecir:** a qué perfiles de clientes llamar primero en la campaña de crédito de consumo, sin molestar a quienes no les interesa.
2. **Nuestro modelo ordena los 20 perfiles casi como el orden perfecto.** En 4 meses de prueba queda a 0.4 puntos o menos del orden perfecto. Su límite está en el nivel del mes y en el azar de octubre, que nadie puede predecir.
3. **El hueco del mercado:** las suites de decisión (Pega, SAS, Salesforce) cuestan miles de dólares al mes y tardan meses en implementarse. Los notebooks abiertos solo muestran curvas. Ninguno muestra la incertidumbre ni el costo legal de llamar a quien no dio permiso. En Perú, Indecopi multó a BBVA con S/ 1.54 millones y a Scotiabank con S/ 1.12 millones por esas llamadas.
4. **Nuestra diferencia:** un plan de llamadas que dice cuánto se gana, cuánto podría fallar y a cuántos clientes no se molesta. Funciona sin internet, cuesta cero y es reproducible de punta a punta.
5. **Stack:** React + three.js en la web (Vercel). Además, una versión descargable para Linux y Windows: Tauri 2 y, más adelante, una CLI y un servidor MCP en Python, con el núcleo de cálculo en TypeScript ([`11`](11-tres-versiones.md), N7 en [`09`](09-decisiones.md)).
6. **Caso real:** octubre de 2025, con el 8.º retiro de AFP y la fiscalización de llamadas de Indecopi. Se contrasta con el resultado privado de Kaggle, publicado el vie 4 dic, 7:00 pm: quedamos 12.º con 0.005530 y la predicción registrada no cayó en su banda ([`12`](12-caso-real.md), [R16](../investigacion/experimentos/R16-privado-vs-prediccion.md)).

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
| [`11-tres-versiones.md`](11-tres-versiones.md) | Web, escritorio, terminal y MCP sobre un solo núcleo; funciones únicas para agentes; IA local |
| [`12-caso-real.md`](12-caso-real.md) | El caso de octubre de 2025, qué se contrasta y la relación con el jurado |
| [`13-mejoras-semifinal.md`](13-mejoras-semifinal.md) | Mejoras para la semifinal: «a quién» seguro, molestias por crédito, predicho frente a real |
| [`14-como-correr.md`](14-como-correr.md) | Cómo correr y probar la web, Tauri, la CLI y el MCP |
| [`17-comunicacion-con-el-servicio.md`](17-comunicacion-con-el-servicio.md) | Alcance solo web y contrato con el servicio FastAPI local (`/salud` y `/chat`): cuerpos, errores, tipos, CSP y CORS |
| [`../pitch/README.md`](../pitch/README.md) | Plan del pitch: apertura con la llamada, guion de 7 minutos, jurado y material visual |

## Reglas para quien lea o edite

- Cada cifra lleva su fuente: una ficha del repo o una URL de [`10-fuentes.md`](10-fuentes.md). Lo no verificado lo dice.
- Las cifras del modelo salen de las fichas del repo. Si una ficha cambia, manda la ficha.
- Los datos de la competencia no van a git ni a servicios externos. El MVP solo usa agregados por perfil (ficha 700).
- Base previa: la ficha [`700-mvp.md`](../investigacion/experimentos/700-mvp.md) y `mvp/generar.py`, una página estática ya probada. Esta propuesta parte de ahí y no la reemplaza sin decisión.
