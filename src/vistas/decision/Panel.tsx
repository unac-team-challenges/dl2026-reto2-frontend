import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { cerca, fmt, pct } from "../../formato";
import { Control } from "./Control";

/** Controles de la campaña, escenarios y KPI principales. */
export function Panel({ d, c }: { d: Datos; c: Campana }) {
  return (
    <section className="panel" aria-labelledby="t-plan">
      <h2 id="t-plan">Plan de la campaña</h2>
      <Control id="capacidad" etiqueta="Clientes que podemos llamar" valor={c.capacidad} mostrar={pct(c.capacidad)}
        min={0.05} max={1} paso={0.05} cambiar={c.setCapacidad} />
      <div className="finales" role="group" aria-label="Escenarios">
        {Object.entries(d.escenarios).map(([k, e]) => (
          <button type="button" key={k} onClick={() => c.elegir(e)}
            title={`${e.nombre}: tasa media ${e.nivel.toFixed(3)}, γ ${e.gamma.toFixed(2)}`}
            aria-pressed={e.forma === c.forma && cerca(e.nivel, c.nivel) && cerca(e.gamma, c.gamma)}>
            {k === d.por_defecto ? `${k} · centro` : k}
          </button>
        ))}
      </div>
      <Control id="nivel" etiqueta="Tasa media de octubre" valor={c.nivel} mostrar={pct(c.nivel, 1)}
        min={0.17} max={0.235} paso={0.0025} cambiar={c.setNivel} />
      <Control id="gamma" etiqueta="Contraste entre perfiles (γ)" valor={c.gamma} mostrar={c.gamma.toFixed(2)}
        min={0.8} max={1.2} paso={0.05} cambiar={c.setGamma} />
      <div className="resultado" aria-live="polite">
        <div className="grande">{pct(c.captado)}</div>
        <p>
          de los créditos esperados, llamando al <strong>{pct(c.llamados)}</strong> de los clientes
          ({fmt(c.llamados * c.total)} de {fmt(c.total)}).
        </p>
        <div className="kpis">
          <div><b>{(c.captado / Math.max(c.llamados, 1e-9)).toFixed(2)}×</b>lo que se capta al azar</div>
          <div><b>{fmt(c.noMolestados)}</b>clientes sin interés que no se llaman</div>
          <div><b>{fmt(c.demanda)}</b>créditos esperados en total</div>
        </div>
      </div>
    </section>
  );
}
