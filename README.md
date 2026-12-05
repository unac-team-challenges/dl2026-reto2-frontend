# dl2026-reto2-frontend

MVP del **Reto 2** de [Data League 2026](https://data-league-2026.web.app/): un plan de llamadas para una campaña de crédito de consumo. Dice a qué perfiles llamar primero, cuántos créditos esperar (como rango) y cuánto podría fallar. Funciona **sin internet**.

Es el **frontend** de un proyecto en tres repos:

| Repo | Qué contiene |
|---|---|
| [dl2026-reto2-backend](https://github.com/unac-team-challenges/dl2026-reto2-backend) | Modelo, envíos, núcleo en Rust y exportador de `datos.json` |
| **dl2026-reto2-frontend** (este) | Web React + three.js y app de escritorio Tauri 2 |
| [dl2026-reto2-infra](https://github.com/unac-team-challenges/dl2026-reto2-infra) | Flujo de trabajo, plantillas, scripts y protección de ramas |

Los tres se clonan **lado a lado** (`backend/`, `frontend/`, `infra/`): esta app compila el núcleo de `../backend/crates`. Para dejarlo listo: `bash infra/scripts/setup.sh`.

## Cómo funciona

```text
backend/mvp/exportar.py  →  public/datos.json  (contrato único, versionado)
backend/crates/nucleo-web  →  src/nucleo/  (WASM, lo genera `pnpm wasm`)
                                   ↓
              Vite + React 19 + TypeScript  →  dist/  (estático)
                                   ├─ web (Vercel, pendiente de D5)
                                   └─ Tauri 2 → .deb / AppImage
```

- La vista por defecto es 2D: matriz, KPI y lista de llamadas. El 3D (`vistas/relieve`) es una pestaña de exploración.
- Sin red en tiempo de ejecución: sin CDN, fuentes web ni analítica.
- Las cifras salen del núcleo en Rust, las mismas que usan la CLI y el servidor MCP del backend.

## Requisitos

- Node 24 y [`pnpm`](https://pnpm.io/)
- Rust estable y [`wasm-pack`](https://rustwasm.github.io/wasm-pack/)
- El repo `backend` clonado al lado, con su `.venv` creado (para generar `datos.json`)
- Para la app de escritorio: [dependencias de sistema de Tauri 2](https://tauri.app/start/prerequisites/)

## Empezar

```bash
git config core.hooksPath .githooks     # bloquea push directo a main y develop
pnpm install
pnpm datos                              # genera public/datos.json con el backend (datos locales)
pnpm wasm                               # compila ../backend/crates/nucleo-web a src/nucleo
pnpm dev                                # http://127.0.0.1:5173
```

`public/datos.json` lleva agregados de la competencia y **no se versiona** ni se publica mientras la decisión D5 siga abierta (`docs/mvp/09-decisiones.md`).

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | `wasm` + `tsc` + `vite build` → `dist/` |
| `pnpm preview` | Sirve `dist/` |
| `pnpm test` | Vitest (necesita `public/datos.json`) |
| `pnpm e2e` | Prueba de humo con Playwright sobre `dist/` (puerto 4174; `NAVEGADOR` = ruta a Chrome/Edge si no hay Chromium de Playwright) |
| `pnpm lint` | Biome |
| `pnpm tauri dev` / `pnpm tauri build` | App de escritorio |

## Estructura

```text
src/            App.tsx, vistas/ (decision, evidencia, relieve), estado y análisis
src/nucleo/     WASM generado (no se versiona)
src-tauri/      app de escritorio; depende de ../backend/crates/nucleo
e2e/            prueba de humo
public/         datos.json (local)
docs/mvp/       propuesta, arquitectura, stack, decisiones y dirección visual
docs/pitch/     guion de 7 minutos, jurado y diapositivas de la semifinal
```

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) compila WASM, ejecuta el lint y el build. Clona `backend` con el secreto `BACKEND_READ_TOKEN` (token con lectura sobre ese repo). No corre Vitest porque necesita `datos.json`.

## Más información

Arquitectura, stack y decisiones abiertas: [`docs/mvp/README.md`](docs/mvp/README.md). Flujo de ramas y PR: en el repo **infra** (`docs/metodologia/flujo.md`).

> Los enlaces relativos de `docs/` hacia `../investigacion/` o `../evento/` apuntan a documentos que ahora viven en el repo backend y pueden estar rotos.
