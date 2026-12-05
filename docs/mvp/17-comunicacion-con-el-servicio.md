# 17 · Alcance solo web y comunicación con el servicio

> **5 dic 2026.** Decisión del humano: el alcance baja a la versión web. Tauri queda en segundo plano y la CLI/MCP no entran por ahora (N10). **Mismo día:** el servicio solo ofrece dos rutas, `/salud` y `/chat` (N11). Issues #31 y #38.

## Alcance

| Versión | Estado |
|---|---|
| Web (`vite preview` en local) | **En alcance** |
| Escritorio (Tauri 2) | Segundo plano. Se retoma solo si sobra tiempo o la demo lo exige. `src-tauri/` se queda como está |
| Terminal (CLI y MCP en Python) | Fuera por ahora |

Sin Tauri no hace falta sidecar de Python, CI de Windows ni tocar la CSP de `tauri.conf.json`. La descarga del CSV y el registro de consentimientos se resuelven en el navegador y en el servicio.

## Cómo se comunican

El frontend habla con el servicio FastAPI del backend por HTTP y JSON, solo en la máquina local, y **solo para el asistente**.

```text
Navegador (127.0.0.1:5173 dev · 127.0.0.1:4173 preview)
  · nucleo.ts + datos.json: plan, perfiles, escenarios, historia y evidencia (sin red)
        │  fetch · JSON: solo /salud y /chat
        ▼
Servicio FastAPI  127.0.0.1:8000  /api/v1
        │ lee                       │ solo para el chat
        ▼                           ▼
frontend/public/datos.json       Ollama (127.0.0.1:11434)
```

- **Quién calcula qué:** plan, perfiles, escenarios, historia y evidencia **no se piden al servicio**: los calcula `src/lib/nucleo.ts` con `datos.json`. El servicio los calcula por su cuenta, con la misma fórmula, solo para responder en el chat.
- El servicio escucha solo en `127.0.0.1`. Es para una persona.
- El contrato es `backend/servicio/openapi.json`, versionado en git. Una prueba del backend falla si la app cambia y el archivo no.
- Si el servicio o Ollama fallan, la web sigue con `respuestas.ts`. Sin servicio no se pierde ninguna pantalla.
- Diseño: `backend/docs/superpowers/specs/2026-12-05-servicio-fastapi-arquitectura-design.md` (estructura y contrato) y `2026-12-05-python-llm-local-design.md` (chat, intenciones y candado de cifras).

## Rutas (prefijo `/api/v1`)

| Método y ruta | `operation_id` | Para qué |
|---|---|---|
| `GET /salud` | `obtener_salud` | Si el servicio, los datos y Ollama están encendidos |
| `POST /chat` | `enviar_chat` | Preguntar al asistente |

No hay más. Cualquier otra ruta (`/plan`, `/perfiles/{perfil}`, `/escenarios`, `/historia/{perfil}`, `/evidencia`) responde 404 con `{"detalle": "Not Found", "codigo": "http_404"}`. Un cliente que las llame está mal escrito: esos datos salen de `nucleo.ts`.

### `GET /salud`

Siempre responde 200: no falla si faltan los datos ni si Ollama está apagado.

```json
{ "servicio": "ok", "datos": true, "ollama": false }
```

| Campo | Significa |
|---|---|
| `servicio` | `"ok"` si el proceso responde |
| `datos` | `true` si `datos.json` se cargó y es válido (versión 1) |
| `ollama` | `true` si Ollama responde **y** tiene descargado el modelo configurado (`DL_MODELO_OLLAMA`). Se sondea con un tope de 1,5 s. Si es `false`, `/chat` responde igual, por palabras clave y plantilla |

### `POST /chat`

Cuerpo (`Content-Type: application/json`):

```json
{
  "mensaje": "¿A quién llamo primero con el 25 %?",
  "historial": [{ "rol": "usuario", "texto": "hola" }],
  "controles": { "capacidad": 0.25, "escenario": "envio-06" }
}
```

| Campo | Tipo y límite |
|---|---|
| `mensaje` | Texto de 1 a 500 caracteres, no solo espacios |
| `historial` | Hasta **4 turnos** `{rol: "usuario" \| "asistente", texto (máx. 500)}`. Se acepta y valida, pero hoy el servicio no lo usa; nunca decide una cifra. Opcional |
| `controles.capacidad` | **Número, fracción de 0 a 1** (`0.25` es 25 %), igual que en `nucleo.ts`. Nunca un porcentaje: `25` da 422; `true` o `"0.5"` también. `null` si no hay. Solo se usa si el mensaje no dice capacidad; si el mensaje dice una que no vale («250 %»), el servicio pide aclarar en vez de usar la de los controles |
| `controles.escenario` | Escenario elegido, hasta 50 caracteres: el id real (`envio-06`) o su número (`06`). `null` si no hay. Solo se usa si el mensaje no dice escenario; uno desconocido responde una frase fija |

Respuesta 200:

```json
{
  "respuesta": "Con una capacidad de 25 % (escenario envio-06) llamas al 25 % de los clientes y se espera captar el 50,8 % de la demanda. Se evita molestar a 62,7 clientes sin interés esperado. Llama primero a: P01 (tasa 70,4 %, 10 clientes); P02 (tasa 37,8 %, 15 clientes).",
  "intencion": "plan",
  "fuente": "plantilla",
  "resultado": {
    "escenario": "envio-06",
    "capacidad": 0.25,
    "captado": 0.5083,
    "llamados": 0.25,
    "no_molestados": 62.7,
    "filas": [
      { "paso": 1, "perfil": "P01", "parte": 1.0, "tasa": 0.7044, "clientes_a_llamar": 10 },
      { "paso": 2, "perfil": "P02", "parte": 0.75, "tasa": 0.3775, "clientes_a_llamar": 15 }
    ]
  }
}
```

> Las cifras de este ejemplo salen de los datos de prueba del backend (4 perfiles), no de `datos.json` real; la forma sí es la real. En el ejemplo, `filas` se recortó a dos.

| Campo | Significa |
|---|---|
| `respuesta` | Texto en español para mostrar tal cual, como **texto plano** (nunca como HTML ni Markdown). Los porcentajes ya vienen formateados («25 %», coma decimal) |
| `intencion` | Una de la lista cerrada: `plan`, `perfil`, `escenarios`, `historia`, `evidencia`, `ayuda`, `fuera_de_alcance` |
| `fuente` | `"llm"` si el texto lo redactó el modelo y pasó el candado de cifras. `"plantilla"` si no hubo modelo, falló o inventó una cifra: entonces el texto es fijo |
| `resultado` | Lo que respalda las cifras del texto. Su forma depende de la intención. `null` en `ayuda`, `fuera_de_alcance` y cuando falta un dato |

**Candado de cifras:** toda cifra del texto sale de una función de `consulta.py`. Si el texto del modelo trae una cifra que no está en el resultado, el servicio lo descarta y responde con la plantilla (`fuente: "plantilla"`). El frontend no necesita revisar cifras, pero tampoco debe recalcular ni «corregir» el texto.

**Lo que no es un error.** Una pregunta fuera de alcance, sin capacidad, con una capacidad que no vale o sin perfil responde **200** con una frase fija. Un perfil solo cuenta si el mensaje lo nombra («P16», «perfil 3»): si el modelo propone uno que el mensaje no dice, se descarta y se pide aclarar.

```json
{
  "respuesta": "¿Con qué capacidad quieres el plan? Dime un porcentaje de clientes entre 0 y 100 %, por ejemplo «plan al 25 %».",
  "intencion": "plan",
  "fuente": "plantilla",
  "resultado": null
}
```

### Errores

El cuerpo de todo error es `RespuestaError`: `{ "detalle": "...", "codigo": "..." }`. `detalle` es legible; `codigo` es estable y es el que debe leer el código.

| Estado | `codigo` | Cuándo | Ejemplo de `detalle` |
|---|---|---|---|
| 422 | `validacion` | Mensaje vacío o de más de 500 caracteres, historial de más de 4 turnos, `capacidad` fuera de 0–1 o que no es número, rol desconocido | `mensaje: String should have at most 500 characters` |
| 503 | `datos_no_disponibles` | `datos.json` no existe o no es válido. Aplica a `/chat`; `/salud` responde 200 con `datos: false` | `No se encontró datos.json: genéralo con mvp/exportar.py.` |
| 404, 405… | `http_<estado>` | Ruta o método que no existen | `Not Found` |

El servicio nunca devuelve en `detalle` el texto del `mensaje`.

## Tipos desde el contrato

`backend/servicio/openapi.json` ya está en `develop` del backend. El comando funciona (probado con `openapi-typescript` 7.13.0):

```bash
# desde la raíz del frontend, con el repo backend clonado al lado
npx openapi-typescript ../backend/servicio/openapi.json -o src/api/servicio.d.ts
```

- `openapi-typescript` va como dependencia de desarrollo con versión fija, como el resto de `package.json`.
- `src/api/servicio.d.ts` se versiona. Cuando cambie `openapi.json`, se regenera y el diff del `.d.ts` muestra qué cambió en el contrato.
- Los tipos salen del archivo, no de memoria: no se escriben a mano los cuerpos de `/chat`.

## Cómo sondear `/salud` y caer a `respuestas.ts`

`src/asistente/respuestas.ts` responde preguntas fijas por pantalla (`PREGUNTAS`) con cifras que la app ya calculó. No entiende texto libre. Es la alternativa y también la base de las plantillas del servicio. Propuesta de flujo (a medir y ajustar al implementarlo):

1. Al abrir el asistente, `GET /api/v1/salud` con un tiempo máximo corto (2 s).
2. Si responde 200 con `servicio: "ok"` y `datos: true`, se habilita el texto libre y se envía a `/chat`. `ollama: false` no impide usarlo: el servicio contesta con plantillas.
3. Si falla la red, el tiempo se agota o `datos` es `false`, el asistente se queda con los botones de `respuestas.ts` y muestra «IA no disponible» con la guía para arrancar el servicio ([Cómo correrlo en local](#cómo-correrlo-en-local)).
4. Si `/chat` falla a mitad de camino (red, tiempo agotado, 503 o 5xx), esa pregunta se responde con `respuestas.ts` si hay una equivalente; si no, se muestra el mismo aviso. No se reintenta en bucle. Un 422 es un error del cliente: no debería ocurrir si se respetan los límites de abajo.
5. Tiempo de `/chat` con Ollama real (`qwen3:0.6b` en CPU, medido el 5 dic): unos 11 s la primera respuesta (carga del modelo) y unos 4,5 s las siguientes. Del lado del servicio, cada lectura a Ollama espera como mucho 15 s al clasificar y 30 s al redactar (`DL_OLLAMA_TIMEOUT_CLASIFICAR`, `DL_OLLAMA_TIMEOUT_REDACTAR`), y con más de `DL_OLLAMA_CONCURRENCIA` (2) preguntas a la vez responde sin el modelo. El tiempo máximo del cliente (M5 en [`09`](09-decisiones.md)) se fija con eso como referencia, en la laptop de la demo.

Nada de esto cambia lo que la web calcula sola: `nucleo.ts` y `datos.json` no dependen del servicio.

## CSP y CORS

**CSP.** Hoy `index.html` no define CSP y la de `src-tauri/tauri.conf.json` tiene `connect-src 'self' ipc: http://ipc.localhost`. Cuando entre el cliente del asistente:

- `connect-src` suma `http://127.0.0.1:8000` **solo en los builds con IA**. El build público (Vercel, si D5 lo permite) no lo suma: no debe poder llamar al servicio.
- El puerto de la CSP y la URL base del cliente cambian juntos si se usa `DL_PUERTO`.
- Tauri está en segundo plano: `tauri.conf.json` no se toca por ahora.

**CORS.** El servicio permite solo estos orígenes, y solo los métodos `GET` y `POST` y la cabecera `Content-Type`:

- `http://127.0.0.1:5173`
- `http://127.0.0.1:4173`
- `tauri://localhost`
- `http://tauri.localhost`

Consecuencias para el frontend:

- Abre la web con `127.0.0.1`, no con `localhost`: `http://localhost:5173` no está en la lista y el navegador bloquea las llamadas (el servicio responde 400 al preflight). Con `pnpm preview --host 127.0.0.1` el servidor queda en esa dirección.
- No envíes otras cabeceras (`Authorization`, `X-...`): el preflight las rechaza.
- `fetch` con `Content-Type: application/json` hace preflight; es lo esperado.
- `X-Request-ID` viaja en cada respuesta y sirve para ligar un error con el log del servicio.

## Cómo correrlo en local

```bash
# servicio (desde backend/servicio)
cd backend/servicio && uv run python -m app.main   # http://127.0.0.1:8000/docs

# web (desde frontend)
pnpm build && pnpm preview --host 127.0.0.1        # http://127.0.0.1:4173
```

- **Nunca** arranques el servicio con `uvicorn --host ...`: `app.main` fija `127.0.0.1` y rechaza otro valor. Con `uvicorn --host 0.0.0.0` el servicio quedaría abierto a toda la red.
- Variables de entorno (prefijo `DL_`): `DL_PUERTO` (por defecto 8000), `DL_DATOS_PATH` (por defecto `frontend/public/datos.json` junto a `backend/`; si la carpeta del frontend se llama distinto, hay que fijarla), `DL_MODELO_OLLAMA` (por defecto `qwen3:0.6b`), `DL_OLLAMA_URL` (por defecto `http://127.0.0.1:11434`), `DL_OLLAMA_TIMEOUT_CLASIFICAR` (15 s), `DL_OLLAMA_TIMEOUT_REDACTAR` (30 s), `DL_OLLAMA_CONCURRENCIA` (2).
- Para usar el modelo: `ollama pull qwen3:0.6b` (o el de `DL_MODELO_OLLAMA`). Sin él, `/salud` dice `ollama: false` y `/chat` responde con plantillas.
- Si cambias `datos.json`, reinicia el servicio: lo lee al arrancar y no lo relee una vez cargado.
- Sin `datos.json` el servicio arranca igual: `/salud` dice `datos: false` y `/chat` da 503 hasta que el archivo aparezca.

## Reglas que el frontend debe respetar

1. **No enviar datos de la competencia en `mensaje`.** Ni filas de clientes ni tablas de `datos.json`. El mensaje es la pregunta de la persona y nada más ([`07`](07-buenas-practicas.md), ficha 700).
2. **`mensaje` de 1 a 500 caracteres.** Se corta o se avisa en la caja de texto; no se manda y se espera el 422.
3. **`historial` de 4 turnos como máximo**, y cada `texto` de 500 caracteres como máximo. Se envían los últimos 4. El historial vive solo en memoria del navegador: no se guarda.
4. **`controles.capacidad` es una fracción de 0 a 1**, la misma que usa `nucleo.ts`. Nunca `25`.
5. **`controles.escenario` es un id real** de `datos.json`, como `envio-06`.
6. **Solo `Content-Type: application/json`** y solo desde un origen de la lista de CORS.
7. **Mostrar `respuesta` tal cual.** No recalcular, no reformatear cifras ni completarlas con las del frontend.
8. **La web no se rompe sin servicio.** Todo lo demás sigue con `nucleo.ts` y `datos.json`.

## Estado actual (5 dic)

- **Backend:** en `develop` está el servicio completo: dominio, `/salud` con `ollama` real, `POST /chat` con orquestador, candado y caída a palabras clave y plantilla (partes 4 y 5, #24 y #32), `servicio/openapi.json` con `scripts/exportar_openapi.py` (parte 6, #33) y los arreglos de capacidad inválida, perfil inventado y sonda de Ollama (#35). Los ejemplos de arriba se revisaron contra ese `openapi.json`.
- **Frontend:** `src/lib/api.ts` (`openapi-fetch` y `openapi-react-query`) sondea `/salud` cada 30 s y la cabecera muestra el estado del servicio (#49). Sus tipos de `/salud` están escritos a mano; falta generarlos desde `openapi.json` y conectar el asistente a `/chat`. `src/asistente/respuestas.ts` sigue respondiendo en local.

## Pendiente en el frontend

1. Generar tipos desde `openapi.json` (comando de arriba) y reemplazar los escritos a mano en `src/lib/api.ts`.
2. Conectar `Asistente.tsx` a `POST /chat` con el cliente de `src/lib/api.ts`.
3. Alternativa si el servicio está apagado: seguir con `datos.json` y con las respuestas locales. La web no debe romperse sin servicio.
4. Sumar `http://127.0.0.1:8000` a `connect-src` solo en los builds con IA.

## Decisiones abiertas

- Si el frontend se publica en Vercel (D5, N5), el navegador tendría que llamar a `127.0.0.1` desde una página `https`. Hoy la demo es solo local, así que no se resuelve.
- N9: el servicio se arranca por separado. El instalador todo en uno queda para después, junto con Tauri.
- Cómo se activa el build con IA: el diseño del backend propone la bandera `VITE_LLM=si`. Sin implementar ni decidir en el frontend.

## Sin verificar

- Los ejemplos de `/chat` de este documento son de plantilla (`fuente: "plantilla"`), con los datos de prueba del backend. No hay aquí un ejemplo con `fuente: "llm"`; el backend lo probó con `qwen3:0.6b` real.
- Los tiempos de `/chat` se midieron en la máquina del backend, no en la laptop de la demo.

Resuelto desde la versión anterior: `/salud.ollama` ya es real (#35); `openapi.json` existe y el comando de `openapi-typescript` funciona; con Ollama encendido pero sin el modelo, `ollama` es `false` y el chat usa palabras clave en vez de responder `fuera_de_alcance` (#35).
