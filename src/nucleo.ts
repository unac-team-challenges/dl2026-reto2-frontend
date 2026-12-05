// Núcleo de cálculo del MVP: funciones puras, sin interfaz. Mismas fórmulas que tenía
// backend/crates/nucleo (Rust), que la web usaba compilado a WASM.

/** El plan en columnas: la posición k es el paso k + 1 (de mayor a menor tasa). `perfiles` son índices desde 0. */
export type Plan = {
  perfiles: number[];
  partes: number[];
  acum_clientes: number[];
  acum_demanda: number[];
  demanda: number;
  captado: number;
  llamados: number;
  /** Clientes sin interés esperado a los que no se llama: Σ clientes no llamados × (1 − tasa). */
  no_molestados: number;
};

type Numeros = ArrayLike<number>;

const suma = (v: Numeros) => Array.from(v).reduce((a, x) => a + x, 0);

function exigirMismoLargo(a: Numeros, b: Numeros, que: string) {
  if (a.length !== b.length) throw new Error(`${que} deben tener un valor por perfil (${a.length} frente a ${b.length}).`);
}

/** Tasa por perfil: `nivel · forma^γ`, normalizada a media 1 ponderada por clientes y recortada a [0, 1]. */
export function tasas(forma: Numeros, clientes: Numeros, nivel: number, gamma: number): number[] {
  exigirMismoLargo(forma, clientes, "forma y clientes");
  const x = Array.from(forma, (f) => f ** gamma);
  const total = suma(clientes);
  const media = x.reduce((a, v, i) => a + v * clientes[i], 0) / total;
  const t = x.map((v) => Math.min(1, Math.max(0, (nivel * v) / media)));
  if (!(total > 0) || t.some((v) => !Number.isFinite(v))) {
    throw new Error("No hay clientes con forma positiva: no se puede calcular la tasa.");
  }
  return t;
}

/** A quién llamar primero si se puede llamar a la fracción `capacidad` (0–1) de los clientes. */
export function plan(tasas: Numeros, clientes: Numeros, capacidad: number): Plan {
  exigirMismoLargo(tasas, clientes, "tasas y clientes");
  const n = Array.from(clientes);
  const total = suma(n);
  const demanda = n.reduce((a, c, i) => a + tasas[i] * c, 0);
  const orden = n.map((_, i) => i).sort((a, b) => tasas[b] - tasas[a] || a - b);

  let resta = Math.min(1, Math.max(0, capacidad)) * total;
  let llamados = 0;
  let captados = 0;
  let noMolestados = 0;
  const salida: Plan = { perfiles: [], partes: [], acum_clientes: [], acum_demanda: [], demanda, captado: 0, llamados: 0, no_molestados: 0 };
  for (const i of orden) {
    const parte = n[i] > 0 ? Math.min(1, Math.max(0, resta / n[i])) : 0;
    resta -= parte * n[i];
    llamados += parte * n[i];
    captados += parte * n[i] * tasas[i];
    noMolestados += (1 - parte) * n[i] * (1 - tasas[i]);
    salida.perfiles.push(i);
    salida.partes.push(parte);
    salida.acum_clientes.push(llamados / total);
    salida.acum_demanda.push(captados / demanda);
  }
  salida.captado = captados / demanda;
  salida.llamados = llamados / total;
  salida.no_molestados = noMolestados;
  return salida;
}
