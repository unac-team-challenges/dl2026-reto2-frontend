# 07 · Buenas prácticas

## Método de trabajo (el del repo, sin cambios)

- Issue con criterio de aceptación → rama `<tipo>/<issue>-<slug>` desde `develop` → PR contra `develop` ([`flujo.md`](../metodologia/flujo.md)).
- Conventional Commits pequeños por tipo (`feat(mvp): …`, `test(mvp): …`). Un agente puede aprobar y hacer merge solo con autorización humana explícita para ese PR (ver `CLAUDE.md`).
- Una ficha `.md` por decisión importante. Nada importante queda solo en el chat (AGENTS.md, regla 13).
- Trabajo por cortes verticales: primero una pantalla que funcione de punta a punta (P0) y después lo demás. Prioridades en [`04-diferenciacion.md`](04-diferenciacion.md).

## Definición de terminado (por cada PR del MVP)

1. `pnpm biome check`, `pnpm tsc --noEmit`, `pnpm vitest run` y `pnpm build` en verde.
2. La prueba del núcleo reproduce `envio-03/04/05` con máx |Δ| ≤ 1e-6, como hoy en `mvp/generar.py`.
3. La prueba de humo de Playwright abre `dist/` **sin red** y guarda una captura a 1280 px y otra a 400 px.
4. El presupuesto de rendimiento se cumple (tabla de abajo).
5. Si el PR agrega una cifra a la pantalla, también agrega su fuente en el panel "cómo lo sabemos".

## Pruebas

| Qué | Herramienta | Caso clave |
|---|---|---|
| Núcleo: `tasas`, `plan`, `bandas` y `noMolestados` | `vitest` | Reproducir los 3 finales; al 100 % de capacidad se capta el 100 % de la demanda; con capacidad 0, 0 llamadas; la media ponderada es igual al nivel |
| Propiedades | `vitest` con casos aleatorios (`fast-check`, si se agrega) | El orden no cambia con el nivel ni con γ > 0 (ficha 700) |
| Contrato `datos.json` | Prueba de esquema en Python (exportador) y en TS (app) | Los dos lados fallan si cambia un campo |
| Interfaz | `@playwright/test` | Abrir, mover la capacidad y ver cambiar el KPI; 3D apagado → la 2D sigue |
| Sin red | `unshare -rn` sobre `vite preview` o sobre el ejecutable de Tauri | Ninguna petición sale (R22) |

## Rendimiento (presupuesto)

| Métrica | Meta | Cómo se mide |
|---|---|---|
| JS de la vista de decisión | ≤ 150 KB gzip | Informe de `vite build` |
| Chunk 3D (three + R3F), cargado aparte | ≤ 250 KB gzip | Informe de `vite build` |
| Primera pantalla útil | < 1 s en la laptop de la demo | Panel *Performance* de Chromium |
| Recalcular al mover un control | < 16 ms (60 cuadros por segundo) | `performance.now()` en una prueba |
| 3D | ≥ 50 cuadros por segundo; si no, se apaga solo | Contador en modo desarrollo |

El presupuesto es una propuesta de partida y se ajusta con la primera medición real.

## Accesibilidad y reglas visuales

- Reglas del taller ([`storytelling.md`](../evento/storytelling.md)): el título dice la conclusión, un solo color de acento, nada de tortas ni 3D decorativo, y KPIs legibles en 3 segundos.
- Paleta segura para daltonismo (escala secuencial de un solo tono). Contraste AA. Todo se puede usar con teclado.
- Punto decimal y porcentajes con un decimal, como el resto del repo.
- Modo presentación: letra grande y sin controles secundarios, para proyector.

## Privacidad y datos

- **Solo agregados por perfil.** Nunca filas de clientes en `datos.json`, en capturas ni en el pitch.
- Los agregados que salen de los datos de la competencia (conteos, historia y cuantiles) no van a git mientras D5 no se decida.
- Sin analítica, *cookies* ni llamadas a terceros.
- Nada de datos externos en el modelo (AGENTS.md, regla 11). En la interfaz, el contexto de mercado (SBS, Indecopi) se muestra como texto con su fuente, no como dato del modelo.

## Uso de IA por los agentes

- Si un agente escribe código del MVP, lo declara en la sección "Agente de IA" del PR, sin `Co-Authored-By` (AGENTS.md, regla 8).
- context7 solo para la documentación de versiones de librerías públicas, sin código ni cifras del repo.
