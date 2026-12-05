import type { Datos } from "../../datos";
import { Detalle } from "./Detalle";
import { Figura } from "./Figura";
import { GraficoPrediccion } from "./GraficoPrediccion";

const f4 = (x: number) => x.toFixed(4);

/** Lo que predijimos antes de subir y lo que pasó: la lección que la app convierte en regla. */
export function Prediccion({ d }: { d: Datos }) {
  const k = d.por_defecto, e = d.escenarios[k], antes = d.evidencia.prediccion[k];
  const r = d.evidencia.regla;
  if (antes === undefined) return null;
  return (
    <section className="ev-sec">
      <div className="ev-texto">
        <p className="ev-etiqueta">B · Predicho frente a real</p>
        <h2>Lo que predijimos y lo que pasó: nos sobreestimamos {(antes / e.mae_privado).toFixed(1)} veces</h2>
        <p className="ev-regla">
          <span className="ev-etiqueta">Regla de esta app</span>
          El centro va por defecto y cada desvío muestra lo que costó. Los rangos salen de meses reales, no del
          simulador.
        </p>
        <Detalle>
        <p className="ev-mas">
          Antes de subir el centro ({k}) escribimos que su error privado sería <strong>{f4(antes)}</strong>. Fue{" "}
          <strong>{f4(e.mae_privado)}</strong>: nos sobreestimamos {(antes / e.mae_privado).toFixed(1)} veces.
        </p>
        <p className="ev-mas">
          El 3 de diciembre registramos una regla: si la terna 03 + 04 + 05 caía fuera de {f4(r.p05)}–{f4(r.p95)},
          nuestro simulador de incertidumbre no describía octubre. Cayó en <strong>{f4(r.real)}</strong>. Por creerle a
          ese simulador elegimos finales que cubrían escenarios y no el centro.
        </p>
        </Detalle>
      </div>
      <div className="ev-lado">
        <Figura n={2} titulo="Error privado: lo que predijimos y lo que pasó (menor = mejor)"
          pie="Fuente: envios/registro.md (predicciones y resultado privado) y la regla del 3 de diciembre.">
          <GraficoPrediccion d={d} k={k} antes={antes} />
        </Figura>
      </div>
    </section>
  );
}
