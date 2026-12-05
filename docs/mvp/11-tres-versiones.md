# 11 · Tres versiones: web, escritorio y terminal (con MCP)

> **5 dic:** el núcleo quedó en TypeScript y la CLI/MCP se harán en Python (N7 en [`09-decisiones.md`](09-decisiones.md)). Este documento es el plan anterior, con Rust.

> Plan pedido por el humano el 4 dic (respuestas a D1, D3 y D6). Los nombres de los comandos son provisionales (N1 en [`09-decisiones.md`](09-decisiones.md)).

## Idea

**Un solo núcleo de cálculo en Rust, cuatro salidas.** Las mismas cifras en todas partes, probadas una sola vez.

```text
                 crates/nucleo  (Rust puro, sin E/S)
       tasas · plan · bandas · no_molestados · backtest · consentimiento
                              │
    ┌──────────────┬──────────┴─────────┬─────────────────────┐
    ▼              ▼                    ▼                     ▼
 WASM (web)     Tauri 2 (escritorio)  CLI + TUI (terminal)   Servidor MCP (agentes)
 Vercel         Linux / Windows       Linux / Windows        stdio, mismo binario
 solo datos     + IA local opcional   para personas          para Claude, Codex, etc.
 y funciones
```

Esto cambia la recomendación de D2: **Rust ya no se justifica por velocidad, sino porque un solo núcleo sirve a cuatro destinos** y evita que la web y la terminal den números distintos.

## Versión 1: web (Vercel)

- React 19 + three.js (D1 aprobado) + núcleo en WASM (`wasm-bindgen` 0.2.130).
- Solo datos y funciones: matriz 2D, relieve 3D, plan, bandas, backtest y "cómo lo sabemos". **Sin IA** (D6).
- Sitio estático: no necesita servidor ni claves.

## Versión 2: escritorio (Tauri 2)

- La misma interfaz que la web, empaquetada con el núcleo nativo (Tauri CLI 2.13; el crate 3.0 sigue en alfa).
- Funciona sin internet y pesa pocos MB porque usa el navegador del sistema.
- **Extras que la web no tiene:**
  - IA local opcional.
  - Registro de consentimientos guardado en disco.
  - Exporta la lista de llamadas a CSV para el marcador del contact center.

## Versión 3: terminal para personas (CLI + TUI)

Un binario por sistema operativo, sin instalar Python ni Node.

| Comando (provisional) | Qué hace |
|---|---|
| `campana plan --capacidad 25%` | Orden de llamada, desembolsos esperados con banda y clientes no molestados |
| `campana perfil P16` | Por qué P16 está primero: forma, historia por mes y banda |
| `campana backtest --mes 2025-08 --capacidad 25%` | Cuánto se habría captado frente al azar y al orden perfecto |
| `campana exportar --capacidad 25% --salida lista.csv` | Lista para el marcador, con su md5 |
| `campana consentimiento revocar <id> --canal llamada` | Registra que el cliente dijo "no me llames" |
| `campana tui` | Pantalla interactiva con teclado: matriz, capacidad y lista (`ratatui` 0.30) |
| `campana mcp` | Arranca el servidor MCP por stdio |

Crates: `clap` 4.6, `ratatui` 0.30, `comfy-table` 8, `serde_json` 1.0, `sha2` (para la cadena de consentimientos).

## Versión 4: servidor MCP para agentes

**Lo que un agente no puede hacer bien solo, y por eso lo hace este servidor:**

| Capacidad única | Por qué le cuesta a un agente sin la herramienta |
|---|---|
| Bandas de incertidumbre calculadas con los sorteos del posterior | Un LLM inventa o redondea cifras; aquí salen de un cálculo determinista |
| Plan con capacidad y perfiles partidos (el último se llama en parte) | Es una optimización con muchos pasos; a mano el agente se equivoca o gasta muchos tokens |
| **Prueba de consentimiento:** registro de solo agregado, encadenado con SHA-256 | Indecopi pone la carga de la prueba en el banco. Un agente no puede "recordar" un consentimiento de forma verificable |
| Procedencia: cada respuesta lleva `evidencia_id`, md5 y commit | El agente puede citar la fuente exacta en vez de parafrasear |
| Funciona sin red y con pocos recursos | No depende de una API ni de la conexión del agente |

**Herramientas** (pocas y con salida corta, según las buenas prácticas de MCP de 2026):

| Herramienta | Entrada | Salida por defecto |
|---|---|---|
| `plan_campana` | capacidad, escenario, % con consentimiento | Tabla de ≤ 20 filas, más 4 KPI y la banda |
| `explicar_perfil` | perfil | 5 líneas y `evidencia_id` |
| `comparar_escenarios` | — | 3 filas (03, 04, 05) |
| `backtest` | mes, capacidad | 3 cifras: modelo, azar y perfecto |
| `consentimiento` | acción (`consultar` / `revocar` / `otorgar`), id | Estado y hash de la entrada |
| `exportar_lista` | capacidad, formato | **Solo la ruta y el md5** del archivo, nunca la lista en el contexto |

Reglas de diseño para no gastar los recursos del agente:

1. Seis herramientas como máximo, con descripciones cortas que dicen qué forma tiene la respuesta.
2. Salida en tabla Markdown compacta y menos de ~1 KB por defecto. `detalle=true` solo si se pide.
3. Lo grande se escribe en un archivo y se devuelve la ruta (patrón *parking*).
4. Proceso nativo por stdio: arranca en milisegundos y usa pocos MB (meta, sin medir).
5. Ninguna llamada de red. Ninguna herramienta borra datos; revocar agrega una entrada nueva.

SDK: `rmcp` 3.12 (Rust oficial). La API cambió entre versiones: se fija la versión exacta y se prueba con el inspector de MCP.

## IA local (solo escritorio y terminal, opcional)

| Modelo | Tamaño aprox. (4 bits) | Herramientas | Uso |
|---|---|---|---|
| **Qwen3 0.6B** (recomendado) | ~500 MB | Nativas; 0.880 en un benchmark comunitario | Explicar el plan en español y responder "¿por qué P16?" |
| Qwen3 1.7B | ~1.1 GB | Mejor que 0.6B | Si la laptop lo aguanta |
| FunctionGemma 270M | ~0.3 GB | La más rápida, pero cae en trampas de palabras clave | Solo si falta RAM |

- Motor: `llama.cpp` mediante el crate `llama-cpp-2` 0.1.161 (CPU, sin GPU). Alternativa: usar Ollama si ya está instalado.
- **El modelo no viene dentro del instalador:** se descarga la primera vez, con su sha256 fijo y comprobado.
- **Candado:** la IA solo redacta. Cada cifra de su texto tiene que existir en la salida de una herramienta; si no, se muestra la plantilla fija.
- Las cifras de tamaño y velocidad salen de blogs y de un benchmark comunitario: **se miden en la laptop de la demo**.

## Prioridad (si el tiempo no alcanza)

1. **P0:** el núcleo con sus pruebas y la web (la demo).
2. **P1:** la CLI y el MCP. Son el mismo binario y comparten el núcleo, así que agregarlos cuesta poco.
3. **P1:** Tauri sin IA.
4. **P2:** IA local y TUI.
