# dl2026-reto2-frontend

MVP del **Reto 2** de [Data League 2026](https://data-league-2026.web.app/): un plan de llamadas para una campaña de crédito de consumo. Dice a qué perfiles llamar primero, cuántos créditos esperar (como rango) y cuánto podría fallar. Funciona **sin internet**.

Es el **frontend** de un proyecto en tres repos:

| Repo | Qué contiene |
|---|---|
| [dl2026-reto2-backend](https://github.com/unac-team-challenges/dl2026-reto2-backend) | Modelo, envíos y exportador de `datos.json` |
| **dl2026-reto2-frontend** (este) | Web React + three.js y app de escritorio Tauri 2 |
| [dl2026-reto2-infra](https://github.com/unac-team-challenges/dl2026-reto2-infra) | Flujo de trabajo, plantillas, scripts y protección de ramas |

Los tres se clonan **lado a lado** (`backend/`, `frontend/`, `infra/`): `pnpm datos` usa el exportador de `../backend`. Para dejarlo listo: `bash infra/scripts/setup.sh`.

## Cómo funciona

```text
backend/mvp/exportar.py  →  public/datos.json  (contrato único, versionado)
                                   ↓
              Vite + React 19 + TypeScript (núcleo en src/nucleo.ts)  →  dist/  (estático)
                                   ├─ web (Vercel, pendiente de D5)
                                   └─ Tauri 2 → .deb / AppImage
```

- La vista por defecto es 2D: matriz, KPI y lista de llamadas. El 3D (`vistas/relieve`) es una pestaña de exploración.
- Sin red en tiempo de ejecución: sin CDN, fuentes web ni analítica.
- Las cifras salen del núcleo en TypeScript (`src/nucleo.ts`); una prueba las compara con los envíos de Kaggle.

## Requisitos

- Node 24 y [`pnpm`](https://pnpm.io/)
- El repo `backend` clonado al lado, con su `.venv` creado (para generar `datos.json`)
- Para la app de escritorio: Rust estable y las [dependencias de sistema de Tauri 2](https://tauri.app/start/prerequisites/) (la web ya no necesita Rust)

## Empezar

```bash
git config core.hooksPath .githooks     # bloquea push directo a main y develop
pnpm install
pnpm datos                              # genera public/datos.json con el backend (datos locales)
pnpm dev                                # http://127.0.0.1:5173
```

`public/datos.json` lleva agregados de la competencia y **no se versiona** ni se publica mientras la decisión D5 siga abierta (`docs/mvp/09-decisiones.md`).

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | `tsc` + `vite build` → `dist/` |
| `pnpm preview` | Sirve `dist/` |
| `pnpm test` | Vitest (necesita `public/datos.json`) |
| `pnpm e2e` | Prueba de humo con Playwright sobre `dist/` (puerto 4174; `NAVEGADOR` = ruta a Chrome/Edge si no hay Chromium de Playwright) |
| `pnpm lint` | Biome |
| `pnpm tauri dev` / `pnpm tauri build` | App de escritorio |

## Estructura

```text
src/            App.tsx, vistas/ (decision, evidencia, relieve), estado y análisis
src/nucleo.ts   núcleo de cálculo (tasas y plan) en TypeScript
src-tauri/      app de escritorio (Tauri 2); solo escribe el CSV que arma la web
e2e/            prueba de humo
public/         datos.json (local)
docs/mvp/       propuesta, arquitectura, stack, decisiones y dirección visual
docs/pitch/     guion de 7 minutos, jurado y diapositivas de la semifinal
```

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) corre `lint-tipos-build` (lint, `tsc` y build) y `playwright-sobre-build` (prueba de construcción, sin datos). No corre Vitest ni `e2e/humo.spec.ts` porque necesitan `datos.json`. `titulo-pr.yml` valida el título del PR (`validar-titulo-pr`) y `etiquetar-conflicto.yml` marca los PR que chocan con su base.

## Más información

Arquitectura, stack y decisiones abiertas: [`docs/mvp/README.md`](docs/mvp/README.md). Flujo de ramas y PR: en el repo **infra** (`docs/metodologia/flujo.md`).

> Los enlaces relativos de `docs/` hacia `../investigacion/` o `../evento/` apuntan a documentos que ahora viven en el repo backend y pueden estar rotos.
