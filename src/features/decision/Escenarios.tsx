import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { cerca } from "@/lib/formato";

const GRUPOS = [
  [false, "Mejores modelos"],
  [true, "Finales que marcamos en Kaggle"],
] as const;

/** Elegir escenario con su nombre en lenguaje del negocio; el puntaje de Kaggle va como dato secundario. */
export function Escenarios({ d, c }: { d: Datos; c: Campana }) {
  const lista = Object.entries(d.escenarios);
  const actual = lista.find(([, e]) => e.forma === c.forma && cerca(e.nivel, c.nivel) && cerca(e.gamma, c.gamma))?.[0];
  return (
    <fieldset className="escenarios">
      <legend>Escenario de octubre</legend>
      {GRUPOS.map(([final, titulo]) => (
        <fieldset key={titulo} className="grupo">
          <legend>{titulo}</legend>
          {lista.filter(([, e]) => e.final === final).map(([k, e]) => (
            <label key={k} className="opcion">
              <input type="radio" name="escenario" checked={actual === k} onChange={() => c.elegir(e)} />
              <span>
                {e.nombre}
                {k === d.por_defecto && <b className="recomendado">recomendado</b>}
              </span>
              <small>{k.replace("envio-", "envío ")}, error en Kaggle {e.mae_privado.toFixed(4)}</small>
            </label>
          ))}
        </fieldset>
      ))}
      {!actual && <p className="nota">Supuestos ajustados a mano.</p>}
    </fieldset>
  );
}
