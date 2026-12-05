import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { Kaggle } from "./Kaggle";
import { Meses } from "./Meses";
import { Prediccion } from "./Prediccion";
import "./evidencia.css";

/** «Cómo lo sabemos»: lo comprobado fuera de muestra, lo predicho frente a lo real y la procedencia. */
export function Evidencia({ d }: { d: Datos; c: Campana }) {
  return (
    <div className="evidencia">
      <Meses d={d} />
      <Prediccion d={d} />
      <Kaggle d={d} />
      <section className="ev-sec ev-notas">
        <p><strong>Lo que no sabemos:</strong> si llamar causa el crédito (es probabilidad, no efecto).</p>
      </section>
    </div>
  );
}
