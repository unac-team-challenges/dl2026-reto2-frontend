import type { Datos } from "../../datos";
import "./graficos.css";

const f4 = (v: number) => v.toFixed(4);
const PASO = 0.005; // separación entre marcas del eje de error

/** Fig. 2: lo predicho (círculo hueco o banda) frente a lo real (círculo de acento), en el mismo eje. */
export function GraficoPrediccion({ d, k, antes }: { d: Datos; k: string; antes: number }) {
  const real = d.escenarios[k].mae_privado, r = d.evidencia.regla;
  const tope = Math.ceil(Math.max(antes, r.p95) / PASO) * PASO;
  const x = (v: number) => `${(100 * v / tope).toFixed(2)}%`;
  const marcas = Array.from({ length: Math.round(tope / PASO) + 1 }, (_, i) => i * PASO);
  const ticks = (rotulos: boolean) => marcas.map((t) => (
    <span key={t} className="ev-tick" style={{ left: x(t) }}>{rotulos && <em>{t.toFixed(3)}</em>}</span>
  ));
  return (
    <>
      <div className="ev-plot" role="img"
        aria-label={`Centro ${k}: predicho ${f4(antes)}, real ${f4(real)}. Terna 03 + 04 + 05: banda ${f4(r.p05)} a ${f4(r.p95)}, real ${f4(r.real)}.`}>
        <div>
          <p className="ev-fila-t">Centro del modelo ({k})<span>predicho {f4(antes)} · real {f4(real)}</span></p>
          <div className="ev-eje">
            {ticks(false)}
            <i className="ev-hilo" style={{ left: x(Math.min(antes, real)), width: x(Math.abs(antes - real)) }} />
            <i className="ev-pto pred" style={{ left: x(antes) }} />
            <i className="ev-pto real" style={{ left: x(real) }} />
          </div>
        </div>
        <div>
          <p className="ev-fila-t">Terna 03 + 04 + 05
            <span>banda {f4(r.p05)}–{f4(r.p95)} · real {f4(r.real)}</span></p>
          <div className="ev-eje">
            {ticks(true)}
            <i className="ev-banda" style={{ left: x(r.p05), width: x(r.p95 - r.p05) }} />
            <i className="ev-med" style={{ left: x(r.mediana) }} />
            <i className="ev-pto real" style={{ left: x(r.real) }} />
          </div>
        </div>
      </div>
      <ul className="ev-leyenda">
        <li><i className="ev-sw-pred" aria-hidden="true" />Predicho antes de subir</li>
        <li><i className="ev-sw-banda" aria-hidden="true" />Banda del simulador (de 5 % a 95 %)</li>
        <li><i className="ev-sw-real" aria-hidden="true" />Error privado real</li>
      </ul>
    </>
  );
}
