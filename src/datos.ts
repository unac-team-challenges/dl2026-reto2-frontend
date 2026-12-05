import { z } from "zod";

z.config(z.locales.es());

const Escenario = z.object({
  forma: z.string(),
  nivel: z.number(),
  gamma: z.number(),
  nombre: z.string(),
  mae_publico: z.number(),
  mae_privado: z.number(),
  /** ¿Lo marcamos como final en Kaggle? */
  final: z.boolean(),
});

const MesEvidencia = z.object({ nivel: z.number(), modelo: z.number(), perfecto: z.number(), spearman: z.number() });

// Contrato que escribe mvp/exportar.py (version 1). Si cambia el exportador, cambia este esquema.
// Los campos que no están aquí se ignoran: un datos.json con campos nuevos no se rechaza.
const EsquemaDatos = z.object({
  version: z.literal(1),
  perfiles: z.array(z.string()),
  matriz: z.object({ filas: z.array(z.string()), columnas: z.array(z.string()) }),
  clientes: z.array(z.number()),
  formas: z.record(z.string(), z.array(z.number())),
  escenarios: z.record(z.string(), Escenario),
  por_defecto: z.string(),
  /** Tasa real por perfil en cada mes de entrenamiento ("2025-05" → 20 tasas). */
  historia: z.record(z.string(), z.array(z.number())),
  /** Contexto del ranking privado: 1.º puesto y corte de clasificación (10.º). */
  kaggle: z.object({ privado_primero: z.number(), privado_decimo: z.number() }),
  evidencia: z.object({
    /** Capacidad de la prueba fuera de muestra (fracción de clientes llamados). */
    capacidad: z.number(),
    /** Por mes: nivel oficial y % de la demanda captada por el modelo y por el orden perfecto (ficha 500 §363). */
    meses: z.record(z.string(), MesEvidencia),
    /** Error privado predicho antes de subir, por envío (registro.md). */
    prediccion: z.record(z.string(), z.number()),
    /** Regla del 3 dic: banda predicha del privado de la terna 03 + 04 + 05 y su valor real. */
    regla: z.object({ p05: z.number(), mediana: z.number(), p95: z.number(), real: z.number() }),
    /** Error medio por perfil fuera de muestra (may, jun, ago): modelo frente a la tasa histórica (validacion.md). */
    linea_base: z.object({ modelo: z.number(), historica: z.number() }),
  }),
  procedencia: z.record(z.string(), z.object({ md5: z.string(), commit: z.string() })),
});

export type Escenario = z.infer<typeof Escenario>;
export type Datos = z.infer<typeof EsquemaDatos>;

/** Valida el JSON ya leído. El error sale en español y nombra el campo. */
export function validarDatos(json: unknown): Datos {
  const version = (json as { version?: unknown } | null)?.version;
  if (version !== undefined && version !== 1) throw new Error(`datos.json versión ${version}; se esperaba 1`);
  const r = EsquemaDatos.safeParse(json);
  if (r.success) return r.data;
  const detalle = r.error.issues.map((i) => `${i.path.join(".") || "(raíz)"}: ${i.message}`).join("; ");
  throw new Error(`datos.json no cumple el contrato: ${detalle}`);
}

export async function cargarDatos(): Promise<Datos> {
  const r = await fetch("./datos.json");
  if (!r.ok) throw new Error(`datos.json: HTTP ${r.status}`);
  return validarDatos(await r.json());
}
