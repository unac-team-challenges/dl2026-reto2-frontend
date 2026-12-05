# zustand, parte 1: estado global — Plan de implementación

> **Para agentes:** SUB-SKILL requerida: `superpowers:subagent-driven-development` (recomendada) o `superpowers:executing-plans`. Los pasos usan casillas (`- [ ]`).

**Meta:** mover capacidad, escenario, guía y «3D visitado» a una tienda `zustand`, sin cambiar nada visible.

**Arquitectura:** una tienda en `src/estado.ts`. `useCampana(d)` sigue devolviendo el mismo tipo `Campana`: lee las entradas (`capacidad`, `forma`, `nivel`, `gamma`) de la tienda y deja el cálculo derivado en `useMemo`. Así las ~20 vistas que reciben `c: Campana` no cambian.

**Tecnología:** `zustand` 5.1.0 (versión fija), `vitest` en entorno `node` (la tienda se prueba con `getState()`, sin React).

**Diseño:** `docs/superpowers/specs/2026-12-05-librerias-consumo-api-design.md` (parte 1). Issue #37.

## Restricciones globales

- Versión fija, sin `^`: `pnpm add --save-exact zustand@5.1.0`.
- Área y vista **no** entran en la tienda; siguen en `App.tsx` (las toma el router en la parte 3). El tema tampoco.
- Las cifras no cambian: `nucleo.test.ts` y `analisis.test.ts` pasan sin tocarlos.
- PR contra `develop`, título `tipo(alcance): descripción`, con `Closes #37`. Sin `Co-Authored-By`.
- Antes del PR: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, `pnpm exec playwright test construccion`.

## Foco de la revisión

- `iniciar` corre dos veces (`StrictMode` en desarrollo): el estado final es el mismo. Lo fija el test de idempotencia.
- Recargar la página vuelve al escenario por defecto y a capacidad 0.25, igual que hoy (nada se guarda): sin test, se comprueba a mano.
- `elegir` cambia `forma`, `nivel` y `gamma` a la vez, en una sola actualización: un test lee los tres tras una llamada.

## Estructura de archivos

- Crear `src/estado.ts`: la tienda y sus acciones.
- Crear `src/estado.test.ts`: pruebas de la tienda.
- Modificar `src/campana.ts`: las entradas salen de la tienda.
- Modificar `src/App.tsx`: `guia` y `con3D` salen de la tienda.
- Modificar `src/main.tsx`: llama a `iniciar` antes de pintar.
- Modificar `package.json` y `pnpm-lock.yaml`.

---

### Tarea 1: la tienda

**Archivos:**
- Crear: `src/estado.ts`
- Prueba: `src/estado.test.ts`

**Interfaces:**
- Produce: `useEstado` (hook de `zustand`; también `useEstado.getState()` y `useEstado.setState()`) con este tipo:

```ts
type Entrada = { forma: string; nivel: number; gamma: number };
type Estado = Entrada & {
  capacidad: number;          // fracción 0–1; inicial 0.25
  guiaAbierta: boolean;       // inicial false
  con3D: boolean;             // inicial false
  iniciar: (e: Entrada) => void;
  setCapacidad: (v: number) => void;
  setNivel: (v: number) => void;
  setGamma: (v: number) => void;
  elegir: (e: Entrada) => void;   // fija forma, nivel y gamma de una vez
  abrirGuia: () => void;
  cerrarGuia: () => void;
  marcar3D: () => void;           // con3D = true; nunca vuelve a false
};
```

- [ ] **Paso 1: escribir las pruebas que fallan** en `src/estado.test.ts`. Antes de cada prueba: `useEstado.setState(useEstado.getInitialState())`. Casos, con estos valores:
  - `capacidad` inicial es `0.25`; `guiaAbierta` y `con3D` son `false`.
  - `setCapacidad(0.5)` deja `capacidad === 0.5`.
  - `iniciar({ forma: "f19", nivel: 0.2, gamma: 1 })` deja `forma === "f19"`, `nivel === 0.2`, `gamma === 1`; llamarlo una segunda vez con lo mismo deja el estado igual (idempotencia).
  - `elegir({ forma: "f07", nivel: 0.25, gamma: 0.9 })` cambia los tres campos tras una sola llamada, y `setNivel(0.18)` y `setGamma(1.1)` cambian solo el suyo.
  - `abrirGuia()` pone `guiaAbierta` en `true`; `cerrarGuia()` en `false`.
  - `marcar3D()` pone `con3D` en `true`, y una segunda llamada lo deja en `true`.
- [ ] **Paso 2: ver que fallan.** Ejecutar: `pnpm exec vitest run src/estado.test.ts`. Esperado: FALLA porque `./estado` no existe.
- [ ] **Paso 3: instalar e implementar.** `pnpm add --save-exact zustand@5.1.0`. Crear `src/estado.ts` con `create<Estado>()` y el tipo de arriba. `forma`, `nivel` y `gamma` empiezan vacíos (`""`, `0`, `0`) hasta que `iniciar` los fija; no se leen antes.
- [ ] **Paso 4: ver que pasan.** Ejecutar: `pnpm exec vitest run src/estado.test.ts`. Esperado: todas en verde.
- [ ] **Paso 5: commit.** `git add package.json pnpm-lock.yaml src/estado.ts src/estado.test.ts docs/superpowers/plans && git commit -m "feat(estado): tienda zustand con capacidad, escenario, guía y 3D"`

### Tarea 2: usar la tienda en `useCampana` y `App.tsx`

**Archivos:**
- Modificar: `src/campana.ts` (los cuatro `useState` de las líneas 11–15)
- Modificar: `src/App.tsx` (`guia`, `setGuia`, `con3D`, `setCon3D`)
- Modificar: `src/main.tsx`

**Interfaces:**
- Consume: `useEstado` y su tipo `Estado` de la tarea 1.
- Produce: `useCampana(d: Datos)` con el **mismo** valor de retorno que hoy (`Campana`): `capacidad`, `setCapacidad`, `forma`, `nivel`, `setNivel`, `gamma`, `setGamma`, `elegir(e: Escenario)`, y el resto derivado.

- [ ] **Paso 1: `useCampana` lee de la tienda.** Reemplazar los `useState` por selectores de `useEstado` (`useEstado((s) => s.capacidad)`, etc.). `elegir` recibe un `Escenario` y llama a `elegir` de la tienda con `{ forma, nivel, gamma }`. Quitar el `useState` y el `import` que dejen de usarse. El `useMemo` de `t`, `resultado`, `pruebas` y `rango` no cambia.
- [ ] **Paso 2: `main.tsx` fija el escenario inicial.** Tras `cargarDatos()` y antes de `raiz.render`, llamar `useEstado.getState().iniciar(datos.escenarios[datos.por_defecto])`.
- [ ] **Paso 3: `App.tsx` usa la tienda para guía y 3D.** `guia` es `useEstado((s) => s.guiaAbierta)`; `setGuia(true)` es `abrirGuia()` y `setGuia(false)` es `cerrarGuia()`; `setCon3D(true)` es `marcar3D()`. `area` y `vista` siguen con `useState`. La lógica de `yaVista` y `marcarVista` no cambia.
- [ ] **Paso 4: verificar.** Ejecutar `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, `pnpm exec playwright test construccion`, `pnpm test` (local, con `public/datos.json`). Esperado: todo en verde, y `nucleo.test.ts` y `analisis.test.ts` sin cambios.
- [ ] **Paso 5: comprobar a mano** con `pnpm dev`: mover la capacidad en Decidir y ver que Resumen y Centro de llamadas muestran lo mismo; elegir otro escenario y ver que cambian nivel y gamma a la vez; abrir la guía con «?» y cerrarla; visitar el 3D y volver a otra pestaña sin que el 3D se reinicie.
- [ ] **Paso 6: commit.** `git add src && git commit -m "feat(estado): useCampana y App usan la tienda zustand"`
