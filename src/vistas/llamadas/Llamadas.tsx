import { useState } from "react";
import { centroLlamadas } from "../../analisis";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { fmt, pct } from "../../formato";
import { useTween } from "../../movimiento";
import { Control } from "../decision/Control";
import { ExportarCsv } from "../decision/ExportarCsv";
import { Lista } from "../decision/Lista";
import { PorQue } from "../decision/PorQue";

const DIAS = 20; // días hábiles de un mes de campaña

/** Centro de llamadas: el plan en llamadas, agentes y llamadas ahorradas frente al azar, junto a la lista. */
export function Llamadas({ d, c }: { d: Datos; c: Campana }) {
  const [porAgente, setPorAgente] = useState(50);
  const [perfil, setPerfil] = useState<number | null>(null);
  const [elegido, setElegido] = useState(c.pasos[0].perfil);
  const set = (i: number | null) => { setPerfil(i); if (i !== null) setElegido(i); };
  const llamadas = c.llamados * c.total;
  const r = centroLlamadas(llamadas, c.creditos, c.demanda / c.total, porAgente, DIAS);
  const agentes = useTween(r.agentes), ahorro = useTween(r.ahorro), dias = useTween(r.diasAgente);
  return (
    <div className="centro">
      <section className="panel" aria-labelledby="t-centro">
        <h2 id="t-centro">Tu centro de llamadas</h2>
        <Control id="capacidad-llamadas" etiqueta="Clientes que puede llamar tu equipo" valor={c.capacidad}
          mostrar={`${pct(c.capacidad)} (${fmt(llamadas)})`} min={0.05} max={1} paso={0.05} cambiar={c.setCapacidad} />
        <div className="control">
          <label htmlFor="por-agente">Llamadas por agente al día</label>
          <input id="por-agente" type="number" inputMode="numeric" min={1} max={500} value={porAgente || ""}
            onChange={(e) => setPorAgente(Math.max(0, +e.target.value))} />
        </div>
        <dl className="kpis" aria-live="polite">
          <div>
            <dt>agentes para hacer las {fmt(llamadas)} llamadas del plan en un mes ({DIAS} días hábiles)</dt>
            <dd className="nuestro">{porAgente > 0 ? fmt(agentes) : "—"}</dd>
          </div>
          <div>
            <dt>llamadas que te ahorras frente a conseguir los mismos créditos llamando al azar</dt>
            <dd>{fmt(ahorro)}</dd>
            {porAgente > 0 && <dd className="rango">≈ {fmt(dias)} días de trabajo de un agente</dd>}
          </div>
        </dl>
        {!(porAgente > 0) && <p className="aviso" role="note">Escribe cuántas llamadas hace un agente al día.</p>}
        <ExportarCsv d={d} c={c} />
        <PorQue d={d} c={c} i={elegido} />
      </section>
      <Lista d={d} c={c} foco={{ perfil, set, ir: () => {} }} sufijo="-centro" />
    </div>
  );
}
