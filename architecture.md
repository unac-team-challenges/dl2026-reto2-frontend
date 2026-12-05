# Arquitectura del frontend

Propuesta de organización de `src/`, adaptada de [bulletproof-react](https://github.com/alan2207/bulletproof-react). Hoy `src/` mezcla en la raíz el cálculo, los datos, el estado, la navegación, componentes de interfaz y el arranque. Este documento fija a dónde va cada cosa y en qué dirección se permiten los imports.

## Principio: flujo unidireccional

El código solo se importa en un sentido: de lo más general a lo más específico.

```text
   lib  ·  stores  ·  config      (base: no conocen a nadie de arriba)
              │
          components               (UI compartida)
              │
           features                (cada una aislada de las demás)
              │
             app                   (compone todo: rutas, layout, arranque)
```

Reglas, de arriba abajo:

1. `lib`, `stores` y `config` no importan de `components`, `features` ni `app`.
2. `components` puede importar de `lib`, `stores` y `config`. Nunca de `features` ni `app`.
3. Una `feature` puede importar de `lib`, `stores`, `config` y `components`. **Nunca de otra feature.**
4. `app` puede importar de todo. Nadie importa de `app`.

Si dos features necesitan la misma pieza, esa pieza sube a `components` (UI) o a `lib` (lógica). Las features se juntan en `app`, no entre ellas.

## Estructura propuesta

```text
src/
├─ app/                      composición: lo único que conoce a todas las features
│  ├─ main.tsx               arranque, carga de datos, imports de CSS global
│  ├─ App.tsx                layout y paso de props a las vistas
│  ├─ router.tsx             TanStack Router
│  └─ estilos/               tokens.css, base.css, movil.css (globales y transversales)
│
├─ features/                 una carpeta por área funcional; cada una es autosuficiente
│  ├─ decision/              Decision, Matriz, Celda, Panel, Kpis, Escenarios, Robustez, PorQue, Ajustes + decision.css, panel.css
│  ├─ resumen/               Resumen, Curva + resumen.css
│  ├─ llamadas/              Llamadas
│  ├─ banco/                 Banco
│  ├─ evidencia/             Evidencia, Meses, Prediccion, Kaggle, Detalle, Figura, gráficos + evidencia.css
│  ├─ relieve/               Relieve, Relieve3D, Escena, terreno, paleta, useAnimacion + relieve.css
│  ├─ guia/                  Guia, pasos + guia.css
│  └─ asistente/             Asistente, respuestas
│
├─ components/               UI compartida entre 2 o más features
│  ├─ layout/                Cabecera, Pestanas, Logo, Tema + cabecera.css
│  └─ campana/               Control, Lista, PorQue, ExportarCsv y el tipo Foco (los usan decision, resumen y llamadas)
│
├─ lib/                      lógica pura, sin React ni DOM, con sus tests al lado
│  ├─ nucleo.ts              tasas(), plan()
│  ├─ analisis.ts            captacion, molestias, porQue, robustez…
│  ├─ datos.ts               esquema zod y cargarDatos (contrato datos.json)
│  ├─ csv.ts
│  ├─ formato.ts             pct, fmt, color…
│  ├─ movimiento.ts          useTween, useFlip, reducirMovimiento
│  └─ preferencias.ts
│
├─ stores/
│  └─ estado.ts              zustand: capacidad, escenario, consentimiento
│
├─ hooks/
│  └─ campana.ts             useCampana: une store + datos + nucleo para las features
│
└─ config/
   └─ navegacion.ts          VISTAS y tipo Vista (AREAS y resolverRuta llegan con el router, #43)
```

Los tests (`*.test.ts`) se quedan al lado del archivo que prueban.

## Dónde cae cada archivo actual

| Hoy | Destino |
|---|---|
| `main.tsx`, `App.tsx` | `app/` (`router.tsx` entra cuando se fusione #43) |
| `estilos/tokens.css`, `base.css`, `movil.css` | `app/estilos/` (globales; `movil.css` es transversal y carga al final) |
| `estilos/cabecera.css` | `components/layout/` |
| `estilos/decision.css` (matriz) y la parte de `panel.css` de resultado, robustez y escenarios | `features/decision/` |
| `estilos/decision.css` (lista, «por qué») y la parte de `panel.css` de panel, KPIs y controles | `components/campana/` (los usan decision y llamadas) |
| `estilos/panel.css` (centro de llamadas) | `features/llamadas/` |
| `estilos/resumen.css` | `features/resumen/`, `features/banco/` y `features/asistente/` |
| `estilos/evidencia.css`, `graficos.css`, `relieve.css`, `guia.css` | su feature |
| `.ajustes` (desplegable que usan decision y evidencia) | `app/estilos/base.css` |
| `vistas/<x>/` | `features/<x>/` |
| `vistas/decision/{Control,Lista,PorQue,ExportarCsv}.tsx` y el tipo `Foco` | `components/campana/` |
| `guia/`, `asistente/` | `features/guia/`, `features/asistente/` |
| `Cabecera`, `Pestanas`, `Logo`, `Tema` | `components/layout/` |
| `nucleo`, `analisis`, `datos`, `csv`, `formato`, `movimiento`, `preferencias` | `lib/` |
| `estado.ts` | `stores/` |
| `campana.ts` | `hooks/` |
| `navegacion.ts` | `config/` |

## Violaciones actuales que esto corrige

- `vistas/llamadas` importa `../decision/{Control,ExportarCsv,Lista}`, y `vistas/resumen` importa `../decision/Control`. Son features que dependen de otra feature. Con la estructura nueva, esas tres piezas pasan a `components/campana/`, junto con `PorQue` (la usa `Lista`) y el tipo `Foco` (antes en `Decision.tsx`, que `Lista` importaba hacia arriba).
- `guia/pasos.ts` importa `Vista` de `navegacion`, y `Guia.tsx` importa de `movimiento`. Con la estructura nueva ambos son imports legítimos desde `config` y `lib`.
- `vistas/resumen/Resumen.tsx` hacía `lazy(() => import("../relieve/FiguraRelieve"))`. **Resuelto por composición:** `App` crea la figura (`lazy` incluido) y se la pasa a `Resumen` como prop `figura`. Subirla a `components/` habría obligado a mover toda la escena 3D (Escena, paleta, terreno…), que no se comparte con nadie más.
- `guia/pasos.ts` importaba el tipo `Vista` desde `App.tsx` (una feature importando de `app`). `VISTAS` y `Vista` pasan a `config/navegacion.ts`.

## Alias de imports

Hoy hay imports como `../../campana`. Con carpetas más profundas empeoran. Se propone un alias `@/` hacia `src/`:

- `tsconfig.json`: `"baseUrl": "."` y `"paths": { "@/*": ["src/*"] }`.
- `vite.config.ts` y `vitest.config.ts`: `resolve.alias` con `@` apuntando a `src`.
- Dentro de una misma feature se siguen usando imports relativos (`./Matriz`). El alias es para cruzar carpetas de primer nivel.

## Cómo se hace cumplir

`biome.json` tiene `style/noRestrictedImports` con un override por capa. Corre dentro de `pnpm lint`, que ya está en el check `lint-tipos-build` del CI.

| Carpeta | No puede importar de |
|---|---|
| `lib`, `stores`, `config` | `hooks`, `components`, `features`, `app` |
| `hooks` | `components`, `features`, `app` |
| `components` | `features`, `app` y rutas `../` |
| `features/<x>` | `app`, otras `features/<y>` y rutas `../` |

- Dentro de una feature se usan imports relativos de su misma carpeta (`./Matriz`); para cruzar carpetas, el alias `@/`.
- Al agregar una feature nueva hay que agregar su override en `biome.json` y añadirla a los grupos de las demás (esta versión de Biome no acepta patrones con `!`, así que cada feature lista a las otras).
- Verificado inyectando una violación en cada capa: Biome las rechaza todas.

## Riesgos al migrar

- **Orden del CSS.** Hoy `main.tsx` importa los CSS en un orden fijo y `movil.css` va al final porque sobrescribe. Si cada feature importa su CSS, el orden cambia. Por eso `main.tsx` importa `tokens` y `base` antes de `App` (así van primero) y `movil.css` después (así va último). Las reglas responsive del 3D viven al final de `relieve.css`, porque ese CSS carga aparte con el chunk del 3D y llegaría después de `movil.css`. Se verificó comparando el CSS compilado antes y después: las mismas 413 reglas, sin conflictos de cascada.
- **Chunks de `lazy`.** `Relieve3D` y `FiguraRelieve` se cargan aparte. Hay que confirmar con `pnpm build` que three.js sigue fuera del chunk inicial.
- **Tauri.** `src-tauri` no lee `src/`, solo el `dist/`. No se ve afectado. Alcance actual: solo web.

## Plan de migración por partes

Cada parte es un PR contra `develop`, que pasa `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` y `pnpm exec playwright test construccion`, más `pnpm test` en local.

1. **Base sin riesgo:** alias `@/` y mover `lib/`, `stores/`, `config/`, `hooks/` (solo `git mv` y arreglar imports).
2. **Componentes compartidos:** `components/layout/` y `components/campana/`, incluyendo sacar `Control`, `Lista` y `ExportarCsv` de `decision`.
3. **Features:** `vistas/*`, `guia/`, `asistente/` pasan a `features/*`; resolver `FiguraRelieve`.
4. **App:** `main`, `App`, `router` pasan a `app/`.
5. **CSS:** cada CSS junto a su feature o componente; en `app/estilos/` quedan `tokens`, `base` y `movil`.
6. **Candado:** reglas de lint de dirección de imports (`biome.json`).

Mover primero lo que no depende de nada (parte 1) hace que las partes siguientes sean cambios de ruta, no de lógica.

## Qué no cambia

- El contrato `datos.json` y el exportador de Python.
- El núcleo sigue siendo TypeScript puro (N7).
- No se agrega ninguna dependencia nueva salvo, si hace falta, dependency-cruiser.
