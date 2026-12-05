# 16 · Dirección visual: editorial de datos

> 5 dic 2026. Decisión del humano: dejar el aspecto de «dashboard» (pizarra oscura, tarjetas y pestañas de píldora) y pasar a una **página editorial de datos**: papel, tinta, un solo color de acento y la matriz como figura anotada. Motivo: el taller de storytelling pide título = conclusión, un acento y el KPI en 3 segundos; y se distingue de lo que presentará otro equipo.

> **Actualización 5 dic 2026:** a pedido del humano se vuelve a la paleta verde del PR #54 (verde banco para la tasa y el modelo, ámbar solo para «llamar», `--llamar-texto` para el ámbar como texto). La estructura editorial (reglas, serifa, figuras) se mantiene; los valores de la tabla de tokens de abajo ya no son los vigentes: manda `src/estilos/tokens.css`.

## Principios

1. **Papel y tinta.** Fondo cálido, texto casi negro. La escala de datos es **neutra** (de papel a tinta). El **único color** es el acento, y solo marca lo que se debe llamar.
2. **Reglas, no tarjetas.** Líneas finas de 1 px separan secciones. Sin sombras, sin fondos de tarjeta, radio máximo 2 px.
3. **Cada título es una conclusión.** El título dice lo que se ve, no el tema. Encima va una etiqueta corta en versalitas («01 · Decidir»).
4. **La matriz es una figura.** Lleva «Fig. 1», pie con la fuente y anotaciones al margen con una línea guía (por ejemplo, la columna del 100 %: «ya son tus clientes»).
5. **La cifra manda.** Números grandes en serifa, con una frase debajo; nada de adornos.
6. **Movimiento con propósito.** Se conserva `movimiento.ts` y las transiciones de vista. Revelado escalonado de la matriz en ≤ 300 ms en total. Todo respeta `prefers-reduced-motion`.

## Tokens (se mantienen los nombres actuales para no romper el CSS ni el 3D)

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--papel` | `#F5F0E6` | `#16140F` | Fondo de la página |
| `--blanco` | `#FBF8F1` | `#1E1B15` | Superficie elevada (inputs, celdas) |
| `--tinta` | `#1A1814` | `#EFE8D8` | Texto principal |
| `--suave` | `#5C574D` | `#B0A998` | Texto secundario |
| `--tenue` | `#8B8579` | `#857F70` | Texto terciario, solo ≥ 18 px o decorativo |
| `--linea` | `#D8CFBD` | `#38342B` | Reglas principales |
| `--linea-2` | `#E6DFD0` | `#2A271F` | Reglas secundarias |
| `--frio` | `#ECE5D6` | `#26231B` | Pistas de barras, fondos muy suaves |
| `--hondo` | `#1A1814` | `#EFE8D8` | Barras y énfasis de datos (tinta, ya no verde azulado) |
| `--llamar` | `#B93A16` | `#FF7A4D` | **El único acento**: llamar, foco, número de orden |
| `--llamar-suave` | `#F6DDD0` | `#3B2418` | Fondo tenue del acento |
| `--alerta` | `#7A5A00` | `#E3B341` | Avisos (ocre, distinto del acento) |
| `--escala-baja` | `#EFE8D8` | `#221F18` | Extremo bajo de la escala de datos |
| `--escala-alta` | `#34312A` | `#D9CFB8` | Extremo alto de la escala de datos |
| `--sobre-alta` | `#FBF8F1` | `#16140F` | Texto sobre el extremo alto |

Tokens nuevos: `--serif` (`"Source Serif 4 Variable", Georgia, serif`), `--sans` (`"IBM Plex Sans Variable", system-ui, sans-serif`), `--medida: 62ch` (ancho de lectura), `--radio: 2px`.

Contraste: texto ≥ 4.5:1, componentes de interfaz ≥ 3:1 (el acento claro `#B93A16` sobre `#F5F0E6` da ≈ 5:1).

## Tipografía

- **Títulos y cifras grandes:** Source Serif 4 Variable (paquete `@fontsource-variable/source-serif-4`, empaquetada, sin red). Cifras con `font-variant-numeric: lining-nums tabular-nums`.
- **Texto, etiquetas y tablas:** IBM Plex Sans Variable (ya incluida). Cifras tabulares.
- Escala: etiqueta 12 px en versalitas con `letter-spacing: .08em`; texto 16 px / 1.55; `h1` `clamp(30px, 4.2vw, 52px)` / 1.05 en serifa 600; `h2` `clamp(22px, 2.6vw, 30px)`; cifra grande `clamp(44px, 6vw, 72px)`.

## Estructura de página

- Rejilla de hasta 1760 px (antes 1240: en pantallas anchas dejaba media pantalla en blanco); a partir de 960 px, texto en 5 columnas y figura en 7; debajo, una sola columna.
- Cabecera tipo periódico: marca «Campaña» a la izquierda, a la derecha una línea de edición («Octubre 2025 · modelo 06») y el botón de tema. Regla fina debajo.
- Debajo de la cabecera, las **áreas del banco** como enlaces de texto (Gerencia · Campañas · Centro de llamadas · Riesgos · Legal y tecnología), fijas al hacer scroll, con subrayado del acento en la activa. Sin píldoras.
- A la izquierda, el **menú de pantallas de esa área**, numerado («01 Resumen»), con una raya del acento en la activa. En menos de 960 px pasa a una fila de texto bajo las áreas.

| Área | Pantallas |
|---|---|
| Gerencia | Resumen · Cómo lo sabemos |
| Campañas | Decidir · Explorar en 3D |
| Centro de llamadas | Centro de llamadas |
| Riesgos | Cómo lo sabemos · Decidir |
| Legal y tecnología | Llevarlo al banco · Cómo lo sabemos |

Dentro de un área nada se repite (Resumen ya trae el 3D y las cifras; el centro de llamadas, la lista). El titular largo solo va en Resumen; cada pantalla lleva un título corto. El respaldo largo de «Cómo lo sabemos» va plegado en «Ver detalle», y el «por qué» de cada perfil se despliega con clic bajo su fila.

## Lo que NO se toca

- El contrato `datos.ts` / `exportar.py`, el núcleo Rust, `analisis.ts`, `campana.ts` y las pruebas (`analisis.test.ts`, `e2e/humo.spec.ts`): se conservan los textos, `aria-label`, roles y selectores que usan.
- El significado de las cifras y su procedencia. Ninguna cifra nueva sin fuente.
- Modo claro y oscuro sin destello (`public/tema.js`), recordado entre visitas.
- Móvil desde 360 px sin scroll horizontal, blancos táctiles de 44 px y foco visible con `--llamar`.
- Todo funciona sin internet (fuentes empaquetadas).
