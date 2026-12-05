# Arquitectura del frontend

Organización de `src/`, adaptada de [bulletproof-react](https://github.com/alan2207/bulletproof-react): carpetas por capa y flujo de imports en un solo sentido. Este documento dice dónde va cada cosa y qué se puede importar desde dónde. El lint (`biome.json`) hace cumplir las reglas.

## Principio: flujo unidireccional

El código solo se importa de lo general a lo específico.

```text
   lib  ·  stores  ·  config      base: no importan de nada de arriba
              │
            hooks                  une store, datos y cálculo para la UI
              │
          components               UI compartida entre features
              │
           features                una por área; aisladas entre sí
              │
             app                   compone todo: arranque, rutas, layout
```

1. `lib`, `stores` y `config` no importan de `hooks`, `components`, `features` ni `app`.
2. `hooks` puede importar de `lib`, `stores` y `config`.
3. `components` puede importar de lo anterior. Nunca de `features` ni `app`.
4. Una `feature` puede importar de todo lo anterior y de su propia carpeta. **Nunca de otra feature ni de `app`.**
5. `app` puede importar de todo. Nadie importa de `app`.

Si dos features necesitan la misma pieza, esa pieza baja a `components` (UI) o a `lib` (lógica). Las features solo se juntan en `app`, por composición: por ejemplo `App` crea la figura 3D y se la pasa a `Resumen` como prop `figura`, así `resumen` no depende de `relieve`.

## Estructura

```text
src/
├─ app/                      composición: lo único que conoce a todas las features
│  ├─ main.tsx               arranque, carga de datos, CSS global
│  ├─ App.tsx                layout y paso de props a las pantallas
│  ├─ router.tsx             TanStack Router, una URL por pantalla
│  └─ estilos/               tokens.css, base.css, movil.css (globales)
│
├─ features/                 una carpeta por área; cada una trae su CSS
│  ├─ decision/              Decision, Matriz, Celda, Panel, Kpis, Escenarios, Robustez, Ajustes
│  ├─ resumen/               Resumen, Curva
│  ├─ llamadas/              Llamadas
│  ├─ banco/                 Banco
│  ├─ evidencia/             Evidencia, Meses, Prediccion, Kaggle, Detalle, Figura, gráficos
│  ├─ relieve/               Relieve3D, FiguraRelieve, Escena, terreno, paleta, useAnimacion
│  ├─ guia/                  Guia, pasos
│  └─ asistente/             Asistente, respuestas
│
├─ components/               UI usada por 2 o más features
│  ├─ layout/                Cabecera, Pestanas, Logo, Tema
│  └─ campana/               Control, Lista, PorQue, ExportarCsv y el tipo Foco
│
├─ hooks/
│  └─ campana.ts             useCampana: store + datos + núcleo
│
├─ lib/                      lógica pura, sin React ni DOM; tests al lado
│  ├─ nucleo.ts              tasas(), plan()
│  ├─ analisis.ts            captacion, molestias, porQue, robustez…
│  ├─ datos.ts               esquema zod y cargarDatos (contrato datos.json)
│  └─ csv.ts · formato.ts · movimiento.ts · preferencias.ts
│
├─ stores/
│  └─ estado.ts              zustand: capacidad, escenario, consentimiento
│
└─ config/
   └─ navegacion.ts          VISTAS, AREAS, tipo Vista, resolverRuta
```

Los tests (`*.test.ts`) viven junto al archivo que prueban.

## Convenciones

- **Alias `@/`** apunta a `src/` (`tsconfig.json`, `vite.config.ts`, `vitest.config.ts`). Se usa para cruzar carpetas de primer nivel (`@/lib/formato`). Dentro de una misma feature o componente, imports relativos (`./Matriz`).
- **CSS junto a quien lo usa.** Cada feature o componente importa su `.css`. En `app/estilos/` solo quedan los globales: `tokens` (variables), `base` (elementos y utilidades comunes, incluido `.ajustes`) y `movil` (reglas responsive transversales).
- **Dónde poner algo nuevo:** lógica sin React → `lib`. Estado global → `stores`. Una pieza de UI que usan dos features → `components`. Todo lo demás de una pantalla → su `feature`.

## Cómo se hace cumplir

`biome.json` tiene `style/noRestrictedImports` con un override por capa. Corre dentro de `pnpm lint`, que ya está en el check `lint-tipos-build` del CI.

| Carpeta | No puede importar de |
|---|---|
| `lib`, `stores`, `config` | `hooks`, `components`, `features`, `app` |
| `hooks` | `components`, `features`, `app` |
| `components` | `features`, `app` y rutas `../` |
| `features/<x>` | `app`, otras `features/<y>` y rutas `../` |

**Al agregar una feature nueva:** agrega su override en `biome.json` y añádela a los grupos de las demás. Esta versión de Biome (2.6.10) no acepta patrones con `!`, así que cada feature lista explícitamente a las otras.

## Orden del CSS (lo que más se rompe)

- `main.tsx` importa `tokens` y `base` antes del router (así van primero) y `movil.css` después (así va último y sobrescribe).
- Las reglas responsive del 3D viven al final de `relieve.css`, no en `movil.css`: ese CSS carga aparte con el chunk del 3D y llegaría después de `movil.css`.
- `Relieve3D` y `FiguraRelieve` se cargan con `lazy`. Tras tocar imports, comprueba con `pnpm build` que three.js sigue fuera del chunk inicial.

## Historial de la migración

Se hizo en 6 partes (issue #44; PRs #45 y #47): alias y `lib`/`stores`/`hooks` → `components` → `features` y `config` → `app` → CSS por feature → lint de imports. Verificación del CSS: el compilado antes y después tiene las mismas 413 reglas.

Dependencias entre features que se eliminaron:

- `llamadas` y `resumen` importaban `Control`, `Lista` y `ExportarCsv` de `decision`. Pasaron a `components/campana/`, junto con `PorQue` y el tipo `Foco`.
- `guia/pasos.ts` importaba el tipo `Vista` desde `App.tsx`. `VISTAS` y `Vista` pasaron a `config/navegacion.ts`.
- `resumen` cargaba `relieve/FiguraRelieve` con `lazy`. Ahora `App` lo crea y se lo pasa por prop.

## Lo que no cambia

- El contrato `datos.json` y el exportador de Python.
- El núcleo sigue en TypeScript puro (N7).
- `src-tauri` no lee `src/`, solo `dist/`. Alcance actual: solo web.
