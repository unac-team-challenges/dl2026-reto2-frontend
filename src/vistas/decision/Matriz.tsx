import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { color, pct, relativo } from "../../formato";
import type { Foco } from "./Decision";

/** Matriz 4 × 5: color = tasa, insignia = paso de llamada. Las insignias entran en el orden de llamada. */
export function Matriz({ d, c, foco }: { d: Datos; c: Campana; foco: Foco }) {
  const { filas, columnas } = d.matriz;
  const lo = Math.min(...c.t), hi = Math.max(...c.t);
  return (
    <section className="matriz-caja" aria-labelledby="t-matriz" data-guia="matriz">
      <h2 id="t-matriz" className="sr">Matriz de perfiles</h2>
      <div className="matriz">
        <div className="cab esquina">Avance de cuotas ↓</div>
        {columnas.map((col) => <div className="cab" key={col}>{col}</div>)}
        {filas.map((f, r) => [
          <div className="fila" key={f}>{f}</div>,
          ...columnas.map((_, k) => {
            const i = r * columnas.length + k, v = c.t[i], s = c.porPerfil.get(i)!, llamada = s.parte > 0;
            return (
              <button
                type="button" key={i}
                className={`celda${llamada ? " llamada" : ""}${foco.perfil === i ? " foco" : ""}`}
                style={{ background: color(v, lo, hi), color: relativo(v, lo, hi) > 0.55 ? "var(--sobre-alta)" : "var(--tinta)",
                  ["--paso" as string]: s.paso }}
                aria-label={`${d.perfiles[i]}: tasa ${pct(v, 1)}, ${llamada ? `llamar en el paso ${s.paso}` : "no se llama"}. Ver en la lista`}
                onPointerEnter={() => foco.set(i)} onPointerLeave={() => foco.set(null)}
                onFocus={() => foco.set(i)} onBlur={() => foco.set(null)} onClick={() => foco.ir(i)}
              >
                <span className="id">{d.perfiles[i]}</span>
                <span className="tasa">{(100 * v).toFixed(1)}<small>%</small></span>
                {llamada && <span className="orden" key={`${s.paso}`}>{s.paso}</span>}
              </button>
            );
          }),
        ])}
      </div>
      <div className="ejes"><span>← Casi toda su deuda en otros bancos</span><span>Toda su deuda en este banco →</span></div>
    </section>
  );
}
