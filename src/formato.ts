export const pct = (x: number, d = 0) => `${(100 * x).toFixed(d)} %`;
export const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
export const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Escala de un solo tono en RGB, para three.js (no entiende variables CSS). */
export function colorRgb(t: number, lo: number, hi: number) {
  const a = [0xe3, 0xec, 0xef], b = [0x0f, 0x4c, 0x5c];
  const s = Math.max(0, Math.min(1, (t - lo) / (hi - lo || 1)));
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * s)).join(",")})`;
}

/** La misma escala para el DOM: sale de los tokens del tema, así cambia sola entre claro y oscuro. */
export function color(t: number, lo: number, hi: number) {
  const s = Math.max(0, Math.min(1, (t - lo) / (hi - lo || 1)));
  return `color-mix(in oklab, var(--escala-alta) ${(100 * s).toFixed(1)}%, var(--escala-baja))`;
}

/** Fracción 0–1 de t entre lo y hi; decide texto claro u oscuro sobre la celda. */
export const relativo = (t: number, lo: number, hi: number) => (t - lo) / (hi - lo || 1);
