export const pct = (x: number, d = 0) => `${(100 * x).toFixed(d)} %`;
export const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
export const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Escala de un solo tono, de --frio a --hondo (taller: un color de acento, sin arcoíris). */
export function color(t: number, lo: number, hi: number) {
  const a = [0xe3, 0xec, 0xef], b = [0x0f, 0x4c, 0x5c];
  const s = Math.max(0, Math.min(1, (t - lo) / (hi - lo || 1)));
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * s)).join(",")})`;
}

/** Fracción 0–1 de t entre lo y hi; decide texto claro u oscuro sobre la celda. */
export const relativo = (t: number, lo: number, hi: number) => (t - lo) / (hi - lo || 1);
