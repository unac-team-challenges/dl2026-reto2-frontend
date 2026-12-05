import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { Kaggle } from "./Kaggle";
import { Meses } from "./Meses";
import { Prediccion } from "./Prediccion";

/** «Cómo lo sabemos»: lo comprobado fuera de muestra, lo predicho frente a lo real y la procedencia. */
export function Evidencia({ d }: { d: Datos; c: Campana }) {
  return (
    <div className="evidencia">
      <Meses d={d} />
      <Prediccion d={d} />
      <Kaggle d={d} />
      <section className="ev-sec ev-notas">
        <p><strong>Datos:</strong> solo agregados por perfil: tasas, número de clientes y tasa real de cada mes.
          Ningún dato de un cliente individual; el plan se calcula aquí mismo, sin servidor.</p>
        <p><strong>Lo que no sabemos:</strong> si llamar causa el crédito (esto es propensión, no efecto) y el orden
          por cliente dentro de cada perfil: aún no lo medimos y no lo prometemos.</p>
      </section>
    </div>
  );
}
