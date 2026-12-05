// Contrato que escribe mvp/exportar.py (version 1). Si cambia el exportador, cambia este archivo.
export type Escenario = {
  forma: string; nivel: number; gamma: number; nombre: string;
  mae_publico: number; mae_privado: number;
  /** ¿Lo marcamos como final en Kaggle? */
  final: boolean;
};

export type Datos = {
  version: number;
  perfiles: string[];
  matriz: { filas: string[]; columnas: string[] };
  clientes: number[];
  formas: Record<string, number[]>;
  escenarios: Record<string, Escenario>;
  por_defecto: string;
  /** Tasa real por perfil en cada mes de entrenamiento ("2025-05" → 20 tasas). */
  historia: Record<string, number[]>;
  /** Contexto del ranking privado: 1.º puesto y corte de clasificación (10.º). */
  kaggle: { privado_primero: number; privado_decimo: number };
  evidencia: {
    /** Capacidad de la prueba fuera de muestra (fracción de clientes llamados). */
    capacidad: number;
    /** Por mes: nivel oficial y % de la demanda captada por el modelo y por el orden perfecto (ficha 500 §363). */
    meses: Record<string, { nivel: number; modelo: number; perfecto: number; spearman: number }>;
    /** Error privado predicho antes de subir, por envío (registro.md). */
    prediccion: Record<string, number>;
    /** Regla del 3 dic: banda predicha del privado de la terna 03 + 04 + 05 y su valor real. */
    regla: { p05: number; mediana: number; p95: number; real: number };
    /** Error medio por perfil fuera de muestra (may, jun, ago): modelo frente a la tasa histórica (validacion.md). */
    linea_base: { modelo: number; historica: number };
  };
  procedencia: Record<string, { md5: string; commit: string }>;
};

export async function cargarDatos(): Promise<Datos> {
  const r = await fetch("./datos.json");
  if (!r.ok) throw new Error(`datos.json: HTTP ${r.status}`);
  const d = (await r.json()) as Datos;
  if (d.version !== 1) throw new Error(`datos.json versión ${d.version}; se esperaba 1`);
  return d;
}
