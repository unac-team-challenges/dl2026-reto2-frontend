import { useMemo } from "react";
import type { Campana } from "@/hooks/campana";
import { captacion } from "@/lib/analisis";
import type { Datos } from "@/lib/datos";
import { pct } from "@/lib/formato";

const N = 40; // puntos de la curva: de 0 % a 100 % de clientes llamados
const A = 300, H = 200; // lienzo del SVG; se estira al ancho de la tarjeta

/**
 * Curva de ganancia: qué parte de los créditos del mes alcanzas según cuántos clientes llamas, con nuestra lista
 * y al azar (la diagonal). El área entre las dos es lo que aporta el modelo.
 */
export function Curva({ d, c }: { d: Datos; c: Campana }) {
  const puntos = useMemo(
    () => Array.from({ length: N + 1 }, (_, k) => [k / N, captacion(c.t, c.t, d.clientes, k / N)] as const),
    [c.t, d.clientes],
  );
  const xy = (x: number, y: number) => `${(x * A).toFixed(1)},${((1 - y) * H).toFixed(1)}`;
  const linea = puntos.map(([x, y]) => xy(x, y)).join(" ");
  const x = c.capacidad, y = c.captado;
  return (
    <figure className="curva">
      <div className="lienzo-curva">
      <svg viewBox={`0 0 ${A} ${H}`} preserveAspectRatio="none" role="img"
        aria-label={`Llamando al ${pct(x)} de los clientes, la lista alcanza el ${pct(y)} de los créditos; al azar, el ${pct(x)}.`}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} className="guia-y" x1={0} x2={A} y1={(1 - g) * H} y2={(1 - g) * H} />
        ))}
        <polygon className="ventaja" points={`${linea} ${xy(1, 1)} ${xy(0, 0)}`} />
        <line className="azar" x1={0} y1={H} x2={A} y2={0} />
        <polyline className="modelo" points={linea} />
        <line className="corte" x1={x * A} x2={x * A} y1={0} y2={H} />
      </svg>
      {/* Marcas en HTML sobre el SVG estirado: así los círculos no se deforman */}
      <span className="punto modelo" style={{ left: `${x * 100}%`, top: `${(1 - y) * 100}%` }} />
      <span className="punto azar" style={{ left: `${x * 100}%`, top: `${(1 - x) * 100}%` }} />
      </div>
      <figcaption>
        <span className="clave modelo">Nuestra lista: {pct(y)} de los créditos</span>
        <span className="clave azar">Al azar: {pct(x)}</span>
        <span className="eje">Clientes llamados →</span>
      </figcaption>
    </figure>
  );
}
