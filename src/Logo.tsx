// Matriz 4 × 5 de perfiles en escala de tinta; con el acento, los 3 primeros de la lista de llamada (P16, P11, P17).
// Misma figura que public/logo.svg.
const TONO = [
  [0.6, 0.43, 0.26, 0.18, 0.18],
  [0.7, 0.53, 0.36, 0.19, 0.18],
  [0, 0.63, 0.46, 0.29, 0.18],
  [0, 0, 0.56, 0.39, 0.22],
]; // 0 = celda que se llama
const CELDAS = TONO.flatMap((fila, r) => fila.map((t, k) => ({ x: k * 10, y: r * 10, t })));

export function Logo() {
  return (
    <svg viewBox="-1 -1 50 40" aria-hidden="true">
      {CELDAS.map(({ x, y, t }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" rx="0.8"
          className={t ? undefined : "acento"} fill={t ? "currentColor" : undefined} fillOpacity={t || undefined} />
      ))}
    </svg>
  );
}
