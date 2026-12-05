# Diseño: librerías para consumir el servicio desde el frontend

Fecha: 5 dic 2026 · Alcance: solo web ([`docs/mvp/17-comunicacion-con-el-servicio.md`](../../mvp/17-comunicacion-con-el-servicio.md)). Estado: propuesta, pendiente de aprobación.

## Intención

El frontend hoy no tiene librerías de estado, validación, rutas ni cliente de API. El backend (FastAPI local) va a exponer rutas y un chat, y el frontend las va a consumir. Se quiere dejar el frontend preparado para eso sin tocar el backend y sin romper lo que ya funciona: cálculo local, `datos.json`, las seis pantallas y la guía.

## Estado actual (lo que el diseño respeta)

- Dependencias: React 19, three, fontsource y Tauri, con versiones fijas (sin `^`). Gestor `pnpm`.
- El estado vive en `useState`: capacidad, escenario (`forma`, `nivel`, `gamma`) en `useCampana` (`src/campana.ts`), y área, vista, `con3D` y guía en `App.tsx`.
- La navegación es de 5 áreas y 6 vistas (`resumen`, `decision`, `llamadas`, `relieve`, `evidencia`, `banco`), con View Transitions. No hay URLs.
- `datos.ts` carga `./datos.json` con `fetch` y comprueba `version === 1` a mano. `main.tsx` no pinta nada hasta que carga.
- El asistente (`src/asistente/`) responde con funciones locales (`respuestas.ts`) sobre preguntas fijas.
- Tema claro y oscuro: `public/tema.js` lo fija antes de React y `Tema.tsx` lo sigue. La guía de primera visita usa `localStorage`.
- `vite.config.ts` usa `base: "./"` para que el mismo `dist` sirva en Vercel, en `vite preview` y en Tauri.
- Tests: `vitest` en entorno `node` sobre `src/**/*.test.ts`. CI: `lint-tipos-build` y `playwright-sobre-build` (sirve el build, sin datos).
- Backend: solo existe `GET /api/v1/salud` (valores fijos). `POST /chat` y las rutas de consulta están en el diseño del backend y faltan. `servicio/openapi.json` aún no existe.

## Objetivos

1. El estado de la interfaz (capacidad, escenario, guía y si el 3D ya se visitó) vive en una tienda `zustand`. El área y la vista no: al llegar la parte 3 las manda el router.
2. `datos.json` y las preferencias guardadas se validan con `zod`. Un `datos.json` roto muestra el aviso de error que ya existe en `main.tsx`, con un mensaje en español.
3. Cada pantalla tiene su URL, con el área en la ruta, usando TanStack Router.
4. El frontend tiene un cliente tipado del servicio sobre TanStack Query, con un indicador del estado del servicio.
5. El asistente usa `POST /chat` y cae a las respuestas locales si el servicio o Ollama fallan.
6. La web sigue funcionando con el servicio apagado.

## No objetivos

- Tocar el backend, `servicio/openapi.json` o el contrato `datos.json`.
- Generar los tipos de la API desde `openapi.json`. Se hace al final, cuando el backend esté completo.
- Pedir al servicio `plan`, `perfiles`, `escenarios`, `historia` o `evidencia`. Eso ya lo calcula `nucleo.ts` con `datos.json`; pedirlo duplicaría el cálculo y ataría la web al servicio.
- Tauri, CLI y MCP (fuera de alcance; el código existente de Tauri no se toca).
- Cambiar el aspecto visual de las pantallas.

## Antiobjetivos

- Que la web no cargue o quede en blanco si el servicio está apagado.
- Que `zustand` guarde datos del servidor, o que TanStack Query guarde estado de la interfaz. Cada uno hace lo suyo.
- Que una recarga o un enlace directo a una pantalla rompa los assets.
- Que cambie una cifra: los tests de `nucleo` y `analisis` deben seguir igual.

## Restricciones

- Versiones fijas, sin `^`, igual que el resto de `package.json`.
- Un PR por parte, contra `develop`, con `Closes #N` y título `tipo(alcance): descripción`. Sin `Co-Authored-By`. Cada parte la hacen un agente desarrollador y uno revisor, y antes de la siguiente se pregunta al humano.
- Antes de cada PR: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` y `pnpm exec playwright test construccion`. Los tests con cifras reales (`pnpm test`, `pnpm e2e`) solo corren en local.
- No se agregan datos de la competencia para que corran en CI.

## Enfoques considerados

- **A. Todo en un PR.** Rápido de escribir, difícil de revisar; si se rompe la navegación o el estado no se sabe cuál cambio lo causó. Descartado.
- **B. Una capa por PR.** Cada parte se prueba sola y se puede frenar entre partes. **Elegido por el humano.**
- **C. Instalar todo y usarlo después.** Deja dependencias sin uso mientras espera al backend. Descartado.

## Decisiones del humano

- Cálculo local con `nucleo.ts`; el servicio aporta lo demás.
- Librerías: `zustand`, `zod`, `@tanstack/react-query`, `openapi-fetch` y `openapi-react-query`, y TanStack Router (no React Router).
- Los tipos desde `openapi.json` se dejan para el final.
- Enfoque B.

## Decisiones propuestas (mías, revisables)

- **Servicio:** solo `salud` y `chat`. Las demás rutas siguen existiendo para la CLI y el MCP.
- **Quién manda sobre área y vista:** la tienda no las guarda. En las partes 1 y 2 siguen en `App.tsx`; en la parte 3 pasan a la ruta, que es su única fuente. El tema tampoco entra en la tienda: sigue con `public/tema.js` y `Tema.tsx`.
- **URL del servicio:** variable `VITE_API_URL`, por defecto `http://127.0.0.1:8000`. El CORS del backend ya permite `http://127.0.0.1:5173` y `http://127.0.0.1:4173`; hay que abrir la web con `127.0.0.1`, no con `localhost`. Desde Vercel (https) no se resuelve: la demo es solo local ([`17`](../../mvp/17-comunicacion-con-el-servicio.md)).
- **Contrato del chat** (diseño del backend, `2026-12-05-servicio-fastapi-arquitectura-design.md`): `POST /api/v1/chat` con `{mensaje, historial (máx. 4 turnos), controles}`; respuesta JSON `{respuesta, intencion, fuente: "llm" | "plantilla", resultado}`. Sin streaming. `fuente: "plantilla"` es una respuesta válida: el backend ya cae a plantillas si Ollama no está.
- **Cuándo el asistente cae a `respuestas.ts`:** red caída, respuesta que no es 2xx, JSON que no cumple el esquema o timeout. El valor del timeout lo fija el implementador.
- **Si `/chat` no existe en el backend al llegar a la parte 5:** la parte espera. No se simula el servicio en el frontend.
- **Profundidad del esquema `zod` de `datos.json`:** cubre todo el tipo `Datos` de `src/datos.ts` (los mismos campos que hoy), pide la forma y los tipos, e ignora campos extra. Así un `datos.json` con campos nuevos no se rechaza.
- **Preferencias de `localStorage` inválidas:** se descartan sin avisar y se usa el valor por defecto.
- **Router:** historial por hash (`#/gerencia/resumen`) y no rutas normales. `base: "./"` hace que un asset relativo se rompa al recargar una ruta con varios segmentos.
- **Rutas escritas a mano**, sin generador de `routeTree.gen.ts`: son seis pantallas.
- **Forma de la ruta:** `/$area/$vista`. Una vista puede estar en varias áreas (por ejemplo `evidencia` en Gerencia y Riesgos), y la URL dice cuál se eligió.
- **Capacidad y escenario como parámetros de búsqueda** (`?capacidad=0.25`), validados con `zod`: **opcional**, solo si el humano lo confirma al llegar a la parte 3.
- **Tipos de la API mientras no exista `openapi.json`:** un tipo `paths` escrito a mano solo para `/salud`, que se reemplaza por el generado al final.

## Partes

| # | Parte | Qué cambia | Cómo se comprueba |
|---|---|---|---|
| 1 | `zustand` | `useCampana` y el estado de la guía y del 3D visitado pasan a una tienda. Área y vista siguen en `App.tsx`. Mismo comportamiento | Tests de la tienda en `vitest`; las cifras no cambian; `playwright construccion` |
| 2 | `zod` | `datos.ts` y las preferencias guardadas (`localStorage`) se validan con esquemas | Pruebas de rechazo con objetos rotos escritos en la prueba; con `datos.json` real solo en local. El error sale en español en el aviso de `main.tsx` |
| 3 | TanStack Router | Una URL por pantalla; las pestañas y áreas navegan por ruta; área y vista salen de la ruta y se quitan de `App.tsx`; View Transitions se conservan | Recargar en `#/campanas/decision` abre esa pantalla; el build sirve desde `vite preview` |
| 4 | Query y cliente | `QueryClientProvider`, cliente `openapi-fetch`, indicador de `salud` en la cabecera | Con el servicio apagado la web carga y el indicador lo dice; con el servicio encendido pasa a «activo» |
| 5 | Chat | `Asistente.tsx` envía `POST /chat` y cae a `respuestas.ts` si falla | Con el servicio apagado el asistente responde igual que hoy. Depende de que el backend tenga `/chat` |

Las partes 1 a 3 no dependen del backend. Las partes 4 y 5 solo necesitan que exista lo que consumen: `salud` ya existe; `chat` lo construye el backend.

## Qué se deja al implementador

- Estructura de carpetas y nombres de la tienda, de los esquemas y de las rutas.
- Tiempos de reintento, caché y sondeo de `salud` en TanStack Query.
- Cómo se ve el indicador de `salud` dentro de la cabecera actual.
- Cómo se adaptan las View Transitions al router.
- Cómo se prueba la tienda sin `jsdom` (el entorno de `vitest` es `node`).
- Valor del timeout del chat y qué mensaje ve la persona cuando el asistente cae a las respuestas locales.

## Abierto (se decide al llegar a la parte)

- **Parte 3:** si capacidad y escenario van en la URL.
- **Parte 5:** si el asistente sigue con botones de preguntas fijas (que ahora van al chat) o suma un campo de texto libre.
