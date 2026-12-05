import type { Datos } from "../../datos";

const f4 = (x: number) => x.toFixed(4);

/** Lo que predijimos antes de subir y lo que pasó: la lección que la app convierte en regla. */
export function Prediccion({ d }: { d: Datos }) {
  const k = d.por_defecto, e = d.escenarios[k], antes = d.evidencia.prediccion[k];
  const r = d.evidencia.regla;
  if (antes === undefined) return null;
  return (
    <section>
      <h2>Lo que predijimos y lo que pasó</h2>
      <p>
        Antes de subir el centro ({k}) escribimos que su error privado sería <strong>{f4(antes)}</strong>. Fue{" "}
        <strong>{f4(e.mae_privado)}</strong>: nos sobreestimamos {(antes / e.mae_privado).toFixed(1)} veces.
      </p>
      <p>
        El 3 de diciembre registramos una regla: si la terna 03 + 04 + 05 caía fuera de {f4(r.p05)}–{f4(r.p95)}, nuestro
        simulador de incertidumbre no describía octubre. Cayó en <strong>{f4(r.real)}</strong>. Por creerle a ese
        simulador elegimos finales que cubrían escenarios y no el centro.
      </p>
      <p className="regla">
        Regla de esta app: el centro va por defecto y cada desvío muestra lo que costó. Los rangos salen de meses
        reales, no del simulador.
      </p>
    </section>
  );
}
