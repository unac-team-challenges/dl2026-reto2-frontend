import type { Datos } from "../../datos";
import { pct } from "../../formato";
import "./graficos.css";

/** Fig. 1: qué parte de la demanda capta cada lista al llamar a la capacidad elegida, mes por mes. */
export function GraficoMeses({ d }: { d: Datos }) {
  const cap = d.evidencia.capacidad;
  const meses = Object.entries(d.evidencia.meses);
  // Eje desde 0 hasta la décima superior al mejor valor: así la altura de las barras no exagera diferencias.
  const tope = Math.ceil(Math.max(...meses.map(([, m]) => m.perfecto), cap) * 10) / 10;
  const x = (v: number) => `${(100 * v / tope).toFixed(2)}%`;
  const nivelMax = Math.max(...meses.map(([, m]) => m.nivel));
  return (
    <>
      <ul className="ev-meses">
        {meses.map(([mes, m]) => (
          <li key={mes} className="ev-mes">
            <span className="ev-mes-id">{mes}
              <small className={m.nivel === nivelMax ? "alto" : undefined}>nivel {pct(m.nivel, 1)}</small>
            </span>
            <span className="ev-pista" aria-hidden="true">
              <i className="ev-modelo" style={{ width: x(m.modelo) }} />
              <i className="ev-marca azar" style={{ left: x(cap) }} />
              <i className="ev-marca" style={{ left: x(m.perfecto) }} />
            </span>
            <span className="ev-mes-v">{pct(m.modelo, 1)}</span>
          </li>
        ))}
      </ul>
      <ul className="ev-leyenda">
        <li><i className="ev-sw-barra" aria-hidden="true" />Demanda captada por el modelo</li>
        <li><i className="ev-sw-perf" aria-hidden="true" />Lista perfecta</li>
        <li><i className="ev-sw-azar" aria-hidden="true" />Azar ({pct(cap)})</li>
      </ul>
    </>
  );
}
