# 05 · Stack propuesto

> **5 dic:** el núcleo quedó en TypeScript y D2 (Rust) fue reemplazada por N7 ([`09-decisiones.md`](09-decisiones.md)). Lo que sigue es el análisis de entonces.

> Propuesta, no decisión (D1–D3 en [`09-decisiones.md`](09-decisiones.md)). Versiones consultadas con `npm view` y `cargo search` el 3 dic 2026. Se fijan en los archivos de bloqueo al crear el proyecto.

## Qué exige el problema (de ahí sale el stack)

| Exigencia | Consecuencia |
|---|---|
| Debe abrir **sin internet** el sábado (plan B de la ficha 700) | Sitio estático, sin CDN ni fuentes web; todo empaquetado |
| Los datos son **20 perfiles y unos miles de sorteos** | No hace falta base de datos ni servidor. El navegador calcula todo en milisegundos |
| Lo juzgan riesgo e ingeniería | Tipos estrictos, pruebas contra los envíos, rendimiento medible |
| El público recuerda lo visual | 3D con GPU para explorar y 2D limpia para decidir |
| 6 horas de construcción con mentores | Herramientas que el equipo ya usa (la Cajathon eligió React y Vite) |

## Recomendación: opción A, web estática con un núcleo aislado

| Capa | Herramienta | Versión | Por qué |
|---|---|---|---|
| Empaquetado y servidor local | `vite` | 8.4 | Arranque instantáneo, salida estática y la misma que la Cajathon |
| Interfaz | `react` | 19.3 | Lo conoce el equipo y tiene el ecosistema 3D más maduro |
| Lenguaje | `typescript` | 7.0 (`strict`) | Tipos en el contrato `datos.json` y en el núcleo de cálculo |
| 3D | `three` + `@react-three/fiber` + `@react-three/drei` | 0.187 · 9.8 · 10.7 | Relieve de la matriz y nube de puntos en WebGL2; R3F 9 va con React 19 |
| 2D (decisión) | `@observablehq/plot` (sobre `d3` 7.9) | 0.6.19 | Gráficos sobrios con pocas líneas, como pide el taller |
| Estado | `zustand` | 5.1 | Una sola tienda para capacidad, escenario y consentimiento |
| Estilos | `tailwindcss` | 4.3 | Sin CSS suelto y con tema claro y oscuro |
| Animación de interfaz | `motion` | 14.14 | Transiciones entre escenarios |
| Calidad | `@biomejs/biome` 2.6 · `vitest` 5.1 · `@playwright/test` 1.65 | — | Lint y formato en uno; pruebas del núcleo; prueba de humo y captura en el navegador |
| Escritorio (plan B) | Tauri | CLI 2.13 (el crate 3.0 sigue en alfa: **no usar**) | Un ejecutable de pocos MB que usa el navegador del sistema. Más liviano que Electron, según comparativas de 2026 |

**Lo que no entra:** base de datos, backend, DuckDB-WASM ni deck.gl. Con 20 filas no se necesitan. deck.gl (9.4) brilla con mapas y millones de puntos, que no tenemos.

## ¿Y Rust?

> **Actualizado el 4 dic:** con las versiones de escritorio, terminal y MCP (D3), la recomendación pasa a un **núcleo en Rust compartido por los 4 destinos** ([`11-tres-versiones.md`](11-tres-versiones.md)). Lo de abajo era el razonamiento solo para la web.

**Recomendación anterior (solo web): Rust solo donde una medición lo justifique.** Hoy el cálculo es de 20 perfiles por unos 3 500 sorteos. En JavaScript son ~70 000 operaciones: menos de un milisegundo.

| Dónde podría entrar | Cuándo vale la pena | Herramienta |
|---|---|---|
| Núcleo de cálculo compilado a WebAssembly (tasas, plan, bandas) | Si se simula la incertidumbre con cientos de miles de sorteos al mover un control, o si se puntúa a ~68 000 clientes en el navegador (D4) | Rust 1.100 (instalado), `wasm-bindgen` 0.2.130, `wasm-pack` 0.15 |
| Escritorio con Tauri | Si el plan B se elige (D3) | Tauri 2 |
| Todo en Rust (Leptos, Dioxus o egui, con wgpu o Bevy) | **No recomendado.** Las librerías de gráficos son jóvenes, las cifras de rendimiento son de sus propios autores y no encontramos casos en producción | — |

Regla práctica: el núcleo se escribe primero en TypeScript, con pruebas. Si un perfilado muestra más de 16 ms por cuadro, se porta a Rust/WASM detrás de la **misma interfaz** y con las mismas pruebas.

## Política de 3D (para no chocar con el jurado)

El taller pide "nada de gráficos 3D" ([`storytelling.md`](../evento/storytelling.md)). Lo que critica es el 3D que **decora**. Las reglas:

1. **La vista de decisión es 2D:** matriz plana, barras ordenadas y tarjetas KPI. Es la que se abre por defecto y la que va a las diapositivas.
2. **El 3D solo se usa cuando la tercera dimensión es un dato:** la altura es la tasa y el tiempo se anima de mayo a octubre. Siempre se puede girar y tiene un botón "volver a 2D".
3. Sin tortas, sin sombras de adorno y con un solo color de acento.
4. Si el 3D baja de 50 cuadros por segundo en la laptop de la demo, se apaga solo.

WebGPU no es obligatorio: Safari solo lo trae desde macOS 26 (Tahoe). Se usa WebGL2, que funciona en todos los navegadores.

## Alternativas consideradas

| Opción | A favor | En contra | Veredicto |
|---|---|---|---|
| **A. TS + React + three.js (+ Rust/WASM si se mide)** | Rápida de construir, estática y visual; un plan B por pieza | Dos lenguajes si entra Rust | **Recomendada** |
| B. Todo Rust (Leptos/Dioxus + wgpu/Bevy) | Un solo lenguaje y binario nativo | Ecosistema de gráficos inmaduro; más riesgo en 6 horas | No |
| C. Python: Streamlit o Dash | El equipo ya tiene el modelo en Python | Necesita servidor; se ve igual que lo que harán otros equipos; difícil de usar sin conexión desde el navegador | No: es lo que nos iguala a los demás |
| D. Mejorar la página actual de `mvp/generar.py` (HTML + JS sin librerías) | Ya funciona y ya está probada (ficha 700) | Sin 3D ni componentes; crece mal | **Plan B** si A no llega a tiempo |
