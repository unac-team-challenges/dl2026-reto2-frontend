import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { color, pct, relativo } from "../../formato";

/** Matriz 4 × 5 de perfiles: color = tasa, insignia = paso de llamada. */
export function Matriz({ d, c }: { d: Datos; c: Campana }) {
  const { filas, columnas } = d.matriz;
  const lo = Math.min(...c.t), hi = Math.max(...c.t);
  return (
    <section aria-labelledby="t-matriz">
      <h2 id="t-matriz" className="sr">Matriz de perfiles</h2>
      <div className="matriz">
        <div className="cab">Avance de cuotas \ deuda en el banco</div>
        {columnas.map((col) => <div className="cab" key={col}>{col}</div>)}
        {filas.map((f, r) => [
          <div className="fila" key={f}>{f}</div>,
          ...columnas.map((_, k) => {
            const i = r * columnas.length + k, v = c.t[i], s = c.porPerfil.get(i)!, llamada = s.parte > 0;
            return (
              <div
                key={i}
                className={`celda${llamada ? " llamada" : ""}`}
                style={{ background: color(v, lo, hi), color: relativo(v, lo, hi) > 0.55 ? "#fff" : "var(--tinta)" }}
                aria-label={`${d.perfiles[i]}: tasa ${pct(v, 1)}${llamada ? `, llamar en el paso ${s.paso}` : ""}`}
              >
                <span className="id">{d.perfiles[i]}</span>
                <span className="tasa">{(100 * v).toFixed(1)}<small>%</small></span>
                <span className="orden">{s.paso}</span>
              </div>
            );
          }),
        ])}
      </div>
      <div className="ejes"><span>Menos deuda en el banco</span><span>Toda la deuda en el banco</span></div>
    </section>
  );
}
