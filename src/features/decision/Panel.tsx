import { Control } from "@/components/campana/Control";
import { ExportarCsv } from "@/components/campana/ExportarCsv";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { fmt, pct } from "@/lib/formato";
import { Ajustes } from "./Ajustes";
import { Kpis } from "./Kpis";
import { Robustez } from "./Robustez";
import "./panel.css";

/** Panel de la decisión: cuánto se puede llamar, qué se logra, qué tan segura es la lista y los supuestos. */
export function Panel({ d, c }: { d: Datos; c: Campana }) {
  return (
    <section className="panel" aria-labelledby="t-plan">
      <h2 id="t-plan">Tu campaña</h2>
      <div data-guia="capacidad">
      <Control id="capacidad" etiqueta="Clientes que puede llamar tu equipo" valor={c.capacidad}
        mostrar={`${pct(c.capacidad)} (${fmt(c.capacidad * c.total)})`}
        min={0.05} max={1} paso={0.05} cambiar={c.setCapacidad} />
      </div>
      <Kpis c={c} />
      <Robustez c={c} />
      <ExportarCsv d={d} c={c} />
      <Ajustes d={d} c={c} />
    </section>
  );
}
