import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { pct } from "../../formato";
import { Control } from "./Control";
import { Escenarios } from "./Escenarios";

const f4 = (x: number) => x.toFixed(4);

/** Escenario y supuestos, plegados: el centro ya está elegido; cada desvío muestra lo que costó en Kaggle. */
export function Ajustes({ d, c }: { d: Datos; c: Campana }) {
  const centro = d.escenarios[d.por_defecto];
  const nivel = d.escenarios["envio-05"], gamma = d.escenarios["envio-03"];
  const fueraDelCentro = c.forma !== centro.forma || c.nivel !== centro.nivel || c.gamma !== centro.gamma;
  return (
    <details className="ajustes">
      <summary>Cambiar el escenario o los supuestos</summary>
      <Escenarios d={d} c={c} />
      <Control id="nivel" etiqueta="Tasa media de octubre" valor={c.nivel} mostrar={pct(c.nivel, 1)}
        min={0.17} max={0.29} paso={0.0025} cambiar={c.setNivel} />
      <Control id="gamma" etiqueta="Diferencia entre perfiles (γ)" valor={c.gamma} mostrar={c.gamma.toFixed(2)}
        min={0.8} max={1.2} paso={0.05} cambiar={c.setGamma} />
      <p className="nota">La tasa media cambia cuántos créditos se esperan; γ, cuánto se separan los perfiles.
        Ninguno cambia el orden de llamada.</p>
      {fueraDelCentro && nivel && gamma && (
        <p className="aviso" role="status">
          Te alejas del centro. En Kaggle, subir la tasa media a {pct(nivel.nivel, 1)} costó
          +{f4(nivel.mae_privado - centro.mae_privado)} de error, y bajar γ a {gamma.gamma.toFixed(2)},
          +{f4(gamma.mae_privado - centro.mae_privado)}. Cubrirnos así nos sacó de la clasificación.
        </p>
      )}
    </details>
  );
}
