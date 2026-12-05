import { plan, tasas } from "./nucleo";

/** CSV `paso,perfil,parte,tasa,clientes_a_llamar`, de mayor a menor tasa. Valida antes de calcular. */
export function armarCsv(
  perfiles: string[],
  forma: number[],
  clientes: number[],
  nivel: number,
  gamma: number,
  capacidad: number,
): string {
  const n = perfiles.length;
  if (n === 0 || forma.length !== n || clientes.length !== n) {
    throw new Error(
      `Se esperaba un valor por perfil: ${n} perfiles, ${forma.length} formas y ${clientes.length} conteos de clientes.`,
    );
  }
  if (!(capacidad >= 0 && capacidad <= 1)) throw new Error(`Capacidad fuera de [0, 1]: ${capacidad}.`);
  if (!Number.isFinite(nivel) || !Number.isFinite(gamma) || forma.some((f) => !Number.isFinite(f) || f < 0)) {
    throw new Error("Nivel, γ y forma deben ser números finitos; la forma, no negativa.");
  }
  const t = tasas(forma, clientes, nivel, gamma);
  const p = plan(t, clientes, capacidad);
  const filas = p.perfiles.map((i, k) => {
    const llamar = Math.round(p.partes[k] * clientes[i]);
    return `${k + 1},${campo(perfiles[i])},${p.partes[k].toFixed(6)},${t[i].toFixed(6)},${llamar}`;
  });
  return `paso,perfil,parte,tasa,clientes_a_llamar\n${filas.join("\n")}\n`;
}

/** Entre comillas si trae coma, comilla o salto; con `'` delante si Excel lo leería como fórmula. */
export function campo(v: string): string {
  const s = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return /[,"\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}
