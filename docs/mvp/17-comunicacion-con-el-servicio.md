# 17 · Alcance solo web y comunicación con el servicio

> **5 dic 2026.** Decisión del humano: el alcance baja a la versión web. Tauri queda en segundo plano y la CLI/MCP no entran por ahora. Issue #31.

## Alcance

| Versión | Estado |
|---|---|
| Web (`vite preview` en local) | **En alcance** |
| Escritorio (Tauri 2) | Segundo plano. Se retoma solo si sobra tiempo o la demo lo exige. `src-tauri/` se queda como está |
| Terminal (CLI y MCP en Python) | Fuera por ahora |

Sin Tauri no hace falta sidecar de Python, CI de Windows ni tocar la CSP de `tauri.conf.json`. La descarga del CSV y el registro de consentimientos se resuelven en el navegador y en el servicio.

## Cómo se comunican

El frontend habla con el servicio FastAPI del backend por HTTP y JSON, solo en la máquina local.

```text
Navegador (127.0.0.1:5173 dev · 127.0.0.1:4173 preview)
        │  fetch · JSON
        ▼
Servicio FastAPI  127.0.0.1:8000  /api/v1
        │ lee                       │ solo para el chat
        ▼                           ▼
frontend/public/datos.json       Ollama (127.0.0.1:11434)
```

- El servicio escucha solo en `127.0.0.1`. Es para una persona.
- El contrato es `backend/servicio/openapi.json`, versionado en git. Una prueba del backend falla si la app cambia y el archivo no.
- CORS permite solo `http://127.0.0.1:5173`, `http://127.0.0.1:4173`, `tauri://localhost` y `http://tauri.localhost`. Usa `127.0.0.1`, no `localhost`: `localhost` no está en la lista.
- Diseño completo: `backend/docs/superpowers/specs/2026-12-05-servicio-fastapi-arquitectura-design.md`.

## Rutas (prefijo `/api/v1`)

| Método y ruta | Qué devuelve |
|---|---|
| `GET /salud` | Estado del servicio, de los datos y de Ollama |
| `GET /plan?capacidad=&escenario=` | Plan de llamadas. `capacidad` es una fracción de 0 a 1, igual que en `nucleo.ts` |
| `GET /perfiles/{perfil}` | Tasa, posición, clientes, forma e historia del perfil |
| `GET /escenarios` | Escenarios con nivel, gamma y errores |
| `GET /historia/{perfil}` | Tasa real por mes |
| `GET /evidencia` | Evidencia de «cómo lo sabemos» |
| `POST /chat` | Entrada `{mensaje, historial (máx. 4 turnos), controles}`. Salida `{respuesta, intencion, fuente: "llm"\|"plantilla", resultado}` |

Códigos: 200, 404 (perfil o escenario), 422 (validación), 503 (datos no cargados). El cuerpo de error es `RespuestaError`.

## Estado actual

- **Backend:** solo existe `GET /salud`, y devuelve valores fijos. El resto de las rutas está en el diseño y falta construirlo.
- **Frontend:** todavía no llama al servicio. `src/datos.ts` hace `fetch("./datos.json")` y `src/asistente/respuestas.ts` responde en local.

## Pendiente en el frontend

1. Generar tipos desde `openapi.json` con `openapi-typescript`.
2. Cliente `fetch` fino con la URL base configurable.
3. Conectar `Asistente.tsx` a `POST /chat`.
4. Alternativa si el servicio está apagado: seguir con `datos.json` y con las respuestas locales. La web no debe romperse sin servicio.

## Cómo correrlo en local

```bash
# servicio (desde backend/servicio)
uv run python -m app.main            # http://127.0.0.1:8000/docs

# web (desde frontend)
pnpm build && pnpm preview           # http://127.0.0.1:4173
```

El puerto del servicio se cambia con `DL_PUERTO`. La ruta de los datos, con `DL_DATOS_PATH`.

## Decisiones abiertas

- Si el frontend se publica en Vercel (D5, N5), el navegador tendría que llamar a `127.0.0.1` desde una página `https`. Hoy la demo es solo local, así que no se resuelve.
- N9: el servicio se arranca por separado. El instalador todo en uno queda para después, junto con Tauri.
