import { Control } from "@/components/campana/Control";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { cerca, pct } from "@/lib/formato";
import { Escenarios } from "./Escenarios";

const f4 = (x: number) => x.toFixed(4), f6 = (x: number) => x.toFixed(6);

/** Escenario y supuestos, plegados: el centro ya está elegido; cada desvío muestra lo que costó en Kaggle. */
export function Ajustes({ d, c }: { d: Datos; c: Campana }) {
  const centro = d.escenarios[d.por_defecto];
  const elegido = Object.values(d.escenarios)
    .find((e) => e.forma === c.forma && cerca(e.nivel, c.nivel) && cerca(e.gamma, c.gamma));
  const aMano = !elegido;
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
      {elegido && elegido !== centro && (
        <p className="aviso" role="note">
          En Kaggle este escenario tuvo un error de {f6(elegido.mae_privado)} (el centro, {f6(centro.mae_privado)}):{" "}
          {elegido.mae_privado < d.kaggle.privado_primero
            ? "también habría quedado 1.º."
            : elegido.mae_privado <= d.kaggle.privado_decimo
              ? "dentro del top 10, pero peor que el centro."
              : "fuera del top 10: cubrirnos así nos costó la clasificación directa."}
        </p>
      )}
      {aMano && (
        <p className="aviso" role="note">
          Supuestos a mano, fuera de lo que probamos. En Kaggle, mover el nivel o γ fuera del centro siempre empeoró
          el error: de {f4(centro.mae_privado)} a entre {f4(d.escenarios["envio-03"]?.mae_privado ?? 0)} y{" "}
          {f4(d.escenarios["envio-05"]?.mae_privado ?? 0)}.
        </p>
      )}
    </details>
  );
}
