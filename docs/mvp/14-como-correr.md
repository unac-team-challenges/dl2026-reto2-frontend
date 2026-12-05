# 14 · Cómo correr y probar el MVP

Rama `feat/48-mvp-web`. Todo corre sin internet una vez instaladas las dependencias.

## 1. Datos (una vez, y cada vez que cambie un envío)

```bash
.venv/bin/python mvp/exportar.py      # escribe mvp/app/public/datos.json y comprueba que reproduce cada envío
```

`datos.json` lleva agregados de la competencia (tasas, clientes y tasa real por perfil y mes). Está en `.gitignore` y
**no se publica** mientras D5 no se decida: `vite build` falla en Vercel salvo con `D5_PUBLICAR=si`.

## 2. Web

```bash
cd mvp/app
pnpm install
pnpm build && pnpm preview            # http://localhost:4173
pnpm dev                              # desarrollo, con recarga
```

- Primera visita: se abre una guía de 6 pasos (se salta con Esc o «Saltar»; «?» la reabre).
- Tema claro u oscuro: sigue al sistema hasta que se elige con el botón; la elección se recuerda.
- Responsive: móvil desde 360 px, tablet y escritorio; en táctil, blancos de 44 px y pellizco en el 3D.

## 3. Escritorio (Tauri 2)

```bash
cd mvp/app && pnpm tauri dev          # o pnpm tauri build para .deb / AppImage (no repartir sin D5)
```

«Exportar lista» escribe un CSV nuevo en Descargas y muestra su SHA-256.

## 4. Terminal y MCP

```bash
cargo build --release -p campana
target/release/campana --datos mvp/app/public/datos.json plan --capacidad 25
claude mcp add campana -- "$PWD/target/release/campana" --datos "$PWD/mvp/app/public/datos.json" mcp
```

- `exportar_lista` del MCP solo elige el **nombre** del CSV; la carpeta es `CAMPANA_EXPORTAR` o
  `~/.local/share/campana/exportaciones`.
- `plan_campana` y `explicar_perfil` devuelven agregados por perfil al proveedor del modelo del agente: con D5 sin
  decidir, úsalo solo con agentes locales o del equipo.

## 5. Verificación completa

```bash
scripts/salud.sh
CARGO_BUILD_JOBS=4 scripts/correr.sh revisor cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cd mvp/app && pnpm test && pnpm lint && NAVEGADOR=/usr/bin/brave pnpm e2e
```

Esperado: 24 pruebas Rust, 6 Vitest, 6 e2e (incluye guía y móvil de 360 px sin scroll horizontal).

## Sin verificar

- Botón de exportar de Tauri con un clic real.
- MCP con el inspector oficial.
- FPS del 3D en la GPU de la laptop de la demo.
