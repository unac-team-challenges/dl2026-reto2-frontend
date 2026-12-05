# 06 · Arquitectura

> Propuesta inicial. La organización real de `src/` está en [`architecture.md`](../../architecture.md). **5 dic:** el núcleo sigue en TypeScript (`src/lib/nucleo.ts`); D2 (Rust) quedó reemplazada por N7 en [`09-decisiones.md`](09-decisiones.md). El contrato `datos.json` no cambia.

## Flujo

```text
 datos/ (local, fuera de git)      envios/*.csv (en git)
        │                                 │
        └──────────┬──────────────────────┘
                   ▼
   mvp/exportar.py  (Python; reutiliza pipeline.py y las cachés)
     · 20 tasas por escenario (03, 04, 05)
     · clientes por perfil (o una versión publicable, D5)
     · cuantiles p05/p50/p95 por perfil del posterior (R08)
     · curvas de ganancia por mes (ficha 500 §363)
     · md5 y commit de cada envío
                   │
                   ▼
   mvp/app/public/datos.json   ← contrato único (esquema versionado)
                   │
                   ▼
   mvp/app  (Vite + React + TS, salida estática en mvp/app/dist)
     ├─ nucleo/      cálculo puro, sin interfaz: tasas(), plan(), bandas(), noMolestados()
     ├─ estado/      zustand: capacidad, escenario, % con consentimiento
     ├─ vistas/
     │    ├─ Decision    matriz 2D + tarjetas KPI + lista de llamadas   (por defecto)
     │    ├─ Relieve3D   matriz 3D animada de mayo a octubre            (exploración)
     │    ├─ Evidencia   curva de ganancia, bandas, md5, límites        ("cómo lo sabemos")
     └─ pruebas/     vitest (núcleo) + playwright (humo y captura)
```

## Decisiones de diseño

| Decisión | Por qué |
|---|---|
| **Un solo contrato: `datos.json`** | La app no lee CSV ni conoce el modelo. Si el modelo cambia, solo cambia el exportador. Lleva `version` y una prueba de esquema |
| **El núcleo es puro** (funciones sin estado ni DOM) | Se prueba sin navegador. Se podría portar a Rust/WASM sin tocar las vistas ([`05-stack.md`](05-stack.md)) |
| **El exportador vive en Python** | Reutiliza `pipeline.py` y las cachés. El cálculo de octubre no se duplica |
| **Misma fórmula que los envíos** | `tasas(nivel, γ)` = nivel · forma^γ normalizada por clientes, como `pipeline.py enviar` y `mvp/generar.py`. La prueba exige reproducir `envio-03/04/05` con error ≤ 1e-6 |
| **La vista de decisión carga primero; el 3D se carga aparte** (`React.lazy`) | La primera pantalla no espera a three.js |
| **Sin red en tiempo de ejecución** | Ni CDN, ni fuentes web, ni analítica. Se comprueba con `unshare -rn`, como en R22 |

## Contrato `datos.json` (borrador)

```json
{
  "version": 1,
  "perfiles": ["P01", "…", "P20"],
  "matriz": {"filas": ["<25", "25–45", "45–65", "≥65"], "columnas": ["0–25", "25–50", "50–75", "75–<100", "100"]},
  "clientes": [0, "…"],
  "forma": [0.0, "…"],
  "escenarios": {"envio-03": {"nivel": 0.200, "gamma": 0.90}, "envio-04": {"nivel": 0.195, "gamma": 1.05}, "envio-05": {"nivel": 0.205, "gamma": 1.00}},
  "bandas": {"p05": [0.0, "…"], "p50": [0.0, "…"], "p95": [0.0, "…"]},
  "historia": {"2025-05": [0.0, "…"], "2025-06": [], "2025-07": [], "2025-08": []},
  "ganancia": {"2025-08": {"pct_clientes": [10, 25, 50], "modelo": [14.5, 34.3, 63.7], "perfecto": [14.5, 34.3, 64.1]}},
  "procedencia": {"envio-05": {"md5": "f35700cc3c6f3caf978b485ba58cf167", "commit": "…"}}
}
```

`historia` lleva la tasa real de cada perfil por mes de entrenamiento: son agregados de los datos de la competencia, así que van en el mismo saco que `clientes` (D5).

## Carpetas

```text
mvp/
├─ generar.py        página actual (ficha 700). Se queda como plan B
├─ exportar.py       nuevo: escribe mvp/app/public/datos.json
└─ app/              nuevo: proyecto Vite (package.json, pnpm-lock.yaml, src/, tests/)
```

`datos.json` y `dist/` quedan fuera de git mientras D5 no se decida, igual que `mvp/index.html` hoy.

## Lo que no se hace

- Backend, login ni base de datos: hay un solo usuario y 20 perfiles.
- Reentrenar el modelo desde la app: el modelo está congelado (R15, R16).
- Puntuar clientes en el navegador mientras D4 no se decida y se mida.
