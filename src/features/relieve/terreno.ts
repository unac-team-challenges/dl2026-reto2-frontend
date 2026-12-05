/** Geometría de las torres: dónde va cada perfil y qué altura tiene su torre. Sin three.js, se prueba solo. */
export const PASO = 1.1; // separación entre centros de perfil
export const ALTO = 3; // altura de la tasa más alta de todos los meses
export const PISO = 0.2; // altura de la más baja: así ningún perfil queda a ras del suelo

export const FILAS = 4, COLS = 5;
export const ANCHO = COLS * PASO, FONDO = FILAS * PASO;
export const MARGEN = 0.45 * PASO; // borde del suelo alrededor de la cuadrícula

/** Centro [x, z] del perfil `i` (0 = P01, fila a fila): la cuadrícula de 4 × 5 queda centrada en el origen. */
export const posicion = (i: number): [number, number] => [
  ((i % COLS) - (COLS - 1) / 2) * PASO,
  (Math.floor(i / COLS) - (FILAS - 1) / 2) * PASO,
];

/** Altura de la torre de una tasa `v` en la escala [lo, max] de todos los meses; con una escala sin ancho, el piso. */
export const alturaTorre = (v: number, lo: number, max: number) => PISO + ((v - lo) / (max - lo || 1)) * (ALTO - PISO);

/**
 * Tasa del plano de corte: a medio camino entre el perfil llamado más bajo y el no llamado más alto, así todo lo
 * llamado queda encima y lo demás debajo. Si se llama a todos, el plano baja al perfil más bajo.
 */
export function corteDelPlan(t: number[], llamado: boolean[]) {
  const si = t.filter((_, i) => llamado[i]), no = t.filter((_, i) => !llamado[i]);
  const bajo = Math.min(...si);
  return no.length ? (bajo + Math.min(bajo, Math.max(...no))) / 2 : bajo;
}

/** Índice de la torre más alta (la primera si hay empate). */
export const indiceMax = (t: number[]) => t.indexOf(Math.max(...t));

/** Con una torre activa (mouse o elegida), las demás se apagan para que ella destaque. */
export const apagada = (i: number, activo: number | null) => activo !== null && activo !== i;

// Entrada escalonada: las torres suben en onda, de la fila de adelante (cerca de la cámara) a la de atrás
export const RETARDO_FILA = 0.14; // segundos entre una fila y la de atrás
export const RETARDO_COL = 0.03; // y entre el centro de la fila y cada borde
export const RETARDO_MAX = (FILAS - 1) * RETARDO_FILA + ((COLS - 1) / 2) * RETARDO_COL;

/** Segundos que espera la torre `i` antes de subir: 0 en el centro de la fila de adelante, RETARDO_MAX en las esquinas del fondo. */
export const retardoTorre = (i: number) =>
  (FILAS - 1 - Math.floor(i / COLS)) * RETARDO_FILA + Math.abs((i % COLS) - (COLS - 1) / 2) * RETARDO_COL;

/**
 * Altura de la torre tras `dt` segundos: se queda quieta hasta que el `reloj` (segundos desde que cambió la meta)
 * llega a su `retardo`, y luego se acerca a la meta de forma exponencial, sin pasarse aunque el cuadro sea largo.
 */
export const alturaEscalonada = (h: number, meta: number, dt: number, reloj: number, retardo: number, k = 4) =>
  reloj < retardo ? h : meta + (h - meta) * Math.exp(-k * dt);

// Vida de la escena
export const PERIODO_PULSO = 2.8; // segundos por brillo de las torres llamadas
const FASE_PULSO = Math.PI / 4; // cada turno brilla un instante después del anterior: el pulso recorre el orden 1 → 6
/** Brillo 0 → 1 de la torre con turno `paso` en el instante `reloj`. */
export const pulso = (reloj: number, paso: number) =>
  0.5 + 0.5 * Math.sin((2 * Math.PI * reloj) / PERIODO_PULSO - paso * FASE_PULSO);

export const AMP_VAIVEN = 0.2; // radianes (unos 11°) a cada lado del encuadre inicial
export const PERIODO_VAIVEN = 22; // segundos por ida y vuelta
/** Giro de la cámara respecto del encuadre inicial, en radianes: un vaivén lento, que no deja los ejes del otro lado. */
export const vaiven = (reloj: number) => AMP_VAIVEN * Math.sin((2 * Math.PI * reloj) / PERIODO_VAIVEN);
