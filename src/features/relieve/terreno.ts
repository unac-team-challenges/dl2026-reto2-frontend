/** Geometría del relieve: dónde va cada perfil y qué altura tiene el terreno entre ellos. Sin three.js, se prueba solo. */
export const PASO = 1.1; // separación entre centros de perfil
export const ALTO = 3; // altura de la tasa más alta de todos los meses
export const PISO = 0.2; // altura de la más baja: así ningún perfil queda a ras del suelo

export const FILAS = 4, COLS = 5, SEG_X = 60, SEG_Z = 48;
export const ANCHO = COLS * PASO, FONDO = FILAS * PASO;
export const LADERA = 0.9 * PASO; // franja fuera de la cuadrícula donde el terreno baja al suelo
export const suave = (x: number) => x * x * (3 - 2 * x);

/**
 * Altura del relieve en (x, z): interpolación entre los centros de los 20 perfiles con pendiente suave, para que
 * cada perfil se lea como una meseta y el terreno no tenga escalones. Fuera de la cuadrícula baja en ladera al suelo.
 */
export function altura(h: ArrayLike<number>, x: number, z: number) {
  const u = Math.min(Math.max(x / PASO + 2, 0), COLS - 1), w = Math.min(Math.max(z / PASO + 1.5, 0), FILAS - 1);
  const c = Math.min(Math.floor(u), COLS - 2), r = Math.min(Math.floor(w), FILAS - 2);
  const fu = suave(u - c), fw = suave(w - r);
  const v = (rr: number, cc: number) => h[rr * COLS + cc];
  const arriba = v(r, c) + (v(r, c + 1) - v(r, c)) * fu, abajo = v(r + 1, c) + (v(r + 1, c + 1) - v(r + 1, c)) * fu;
  const borde = Math.min(ANCHO / 2 + LADERA - Math.abs(x), FONDO / 2 + LADERA - Math.abs(z)) / LADERA;
  return (arriba + (abajo - arriba) * fw) * suave(Math.min(Math.max(borde, 0), 1));
}

/**
 * Tasa del plano de corte: a medio camino entre el perfil llamado más bajo y el no llamado más alto, así todo lo
 * llamado queda encima y lo demás debajo. Si se llama a todos, el plano baja al perfil más bajo.
 */
export function corteDelPlan(t: number[], llamado: boolean[]) {
  const si = t.filter((_, i) => llamado[i]), no = t.filter((_, i) => !llamado[i]);
  const bajo = Math.min(...si);
  return no.length ? (bajo + Math.min(bajo, Math.max(...no))) / 2 : bajo;
}
