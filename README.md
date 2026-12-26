# Plan de llamadas para campañas de crédito · Data League 2026

App web en React y TypeScript para una campaña de crédito de consumo: el MVP del **Reto 2** de [Data League 2026](https://data-league-2026.web.app/). Dice a qué perfiles llamar primero, cuántos créditos esperar (como rango) y cuánto podría fallar. Funciona **sin internet**.

**Finalista de Data League 2026**, datathon universitaria en la FIEECS de la Universidad Nacional de Ingeniería (UNI), Lima, Perú. El equipo superó la semifinal y compitió en la Gran Final entre 6 equipos (5 de diciembre de 2026).

> **English:** offline-first React and TypeScript dashboard that ranks which customer segments a bank should call first in a consumer credit campaign. Data League 2026 finalist team, Lima, Peru.

**Equipo:** Alex Josue Ynocencio Callirgos, Leandro Zahir Rojas Ortega, Favio Enrique Brañez Choquemamani y Sebastian Rodrigo Rabanal Francia.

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
              Vite + React 19 + TypeScript (núcleo en src/lib/nucleo.ts)  →  dist/  (estático)
                                   ├─ web (Vercel, pendiente de D5)
                                   └─ Tauri 2 → .deb / AppImage
```

- La vista por defecto es 2D: matriz, KPI y lista de llamadas. El 3D (`features/relieve`) es una pestaña de exploración.
- Sin red en tiempo de ejecución: sin CDN, fuentes web ni analítica.
- Las cifras salen del núcleo en TypeScript (`src/lib/nucleo.ts`); una prueba las compara con los envíos de Kaggle.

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
src/app/        arranque, rutas y layout (lo único que conoce a todas las features)
src/features/   una carpeta por pantalla: decision, resumen, llamadas, banco, evidencia, relieve, guia, asistente
src/components/ UI compartida entre features (layout, campana)
src/hooks/      useCampana
src/lib/        lógica pura (nucleo, analisis, datos, csv, formato) con sus pruebas
src/stores/     estado global (zustand)
src/config/     vistas, áreas y rutas
architecture.md reglas de imports y cómo se hacen cumplir con el lint
src-tauri/      app de escritorio (Tauri 2); solo escribe el CSV que arma la web
e2e/            prueba de humo
public/         datos.json (local)
docs/mvp/       propuesta, arquitectura, stack, decisiones y dirección visual
docs/pitch/     guion de 7 minutos, jurado y diapositivas de la semifinal
```

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) ejecuta el lint y el build. No corre Vitest porque necesita `datos.json`.

## Más información

Arquitectura, stack y decisiones abiertas: [`docs/mvp/README.md`](docs/mvp/README.md). Flujo de ramas y PR: en el repo **infra** (`docs/metodologia/flujo.md`).

> Los enlaces relativos de `docs/` hacia `../investigacion/` o `../evento/` apuntan a documentos que ahora viven en el repo backend y pueden estar rotos.
