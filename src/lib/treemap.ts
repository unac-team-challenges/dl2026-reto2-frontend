export type Rect = { x: number; y: number; w: number; h: number };

/** Peor relación de aspecto de una fila de áreas `fila` apilada contra un lado de longitud `lado`. */
function peor(fila: number[], suma: number, lado: number) {
  if (suma <= 0 || lado <= 0) return Number.POSITIVE_INFINITY;
  const mayor = fila[0], menor = fila[fila.length - 1]; // la fila va en orden descendente
  const l2 = lado * lado, s2 = suma * suma;
  return Math.max((l2 * mayor) / s2, s2 / (l2 * menor));
}

/**
 * Treemap «squarified» (Bruls, Huizing y van Wijk): un rectángulo por valor, en el mismo orden de entrada,
 * que llena exactamente w × h con áreas proporcionales a los valores.
 * Valores no positivos o no finitos cuentan como 0 y reciben un rectángulo vacío en (0, 0).
 * Si w, h o la suma son 0 (o negativos), todos los rectángulos salen vacíos.
 */
export function squarify(valores: number[], w: number, h: number): Rect[] {
  const vacio = (): Rect => ({ x: 0, y: 0, w: 0, h: 0 });
  const salida: Rect[] = valores.map(vacio);
  const limpios = valores.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = limpios.reduce((a, b) => a + b, 0);
  if (!(w > 0) || !(h > 0) || !Number.isFinite(w) || !Number.isFinite(h) || total <= 0) return salida;

  // Solo los positivos, de mayor a menor (desempate por índice: resultado determinista).
  const orden = limpios
    .map((v, i) => ({ i, a: (v / total) * w * h }))
    .filter((e) => e.a > 0)
    .sort((p, q) => q.a - p.a || p.i - q.i);

  let x = 0, y = 0, ancho = w, alto = h;
  let fila: { i: number; a: number }[] = [];

  const colocar = (ultima: boolean) => {
    const suma = fila.reduce((s, e) => s + e.a, 0);
    if (ancho >= alto) {
      // El lado corto es el alto: la fila es una columna de ancho `grosor` con bloques apilados.
      const grosor = ultima ? ancho : Math.min(ancho, suma / alto);
      let cy = y;
      fila.forEach((e, k) => {
        const hh = k === fila.length - 1 ? y + alto - cy : e.a / grosor;
        salida[e.i] = { x, y: cy, w: grosor, h: hh };
        cy += hh;
      });
      x += grosor; ancho -= grosor;
    } else {
      const grosor = ultima ? alto : Math.min(alto, suma / ancho);
      let cx = x;
      fila.forEach((e, k) => {
        const ww = k === fila.length - 1 ? x + ancho - cx : e.a / grosor;
        salida[e.i] = { x: cx, y, w: ww, h: grosor };
        cx += ww;
      });
      y += grosor; alto -= grosor;
    }
    fila = [];
  };

  orden.forEach((e, k) => {
    const lado = Math.min(ancho, alto);
    const areas = fila.map((f) => f.a);
    const suma = areas.reduce((s, a) => s + a, 0);
    if (fila.length > 0 && peor([...areas, e.a], suma + e.a, lado) > peor(areas, suma, lado)) colocar(false);
    fila.push(e);
    if (k === orden.length - 1) colocar(true);
  });
  return salida;
}
