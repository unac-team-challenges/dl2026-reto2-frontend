import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { fmt, pct } from "../../formato";

/** Orden de llamada: de mayor a menor tasa, con la demanda acumulada. */
export function Lista({ d, c }: { d: Datos; c: Campana }) {
  const { filas, columnas } = d.matriz;
  return (
    <section className="lista" aria-labelledby="t-lista">
      <h2 id="t-lista">Orden de llamada</h2>
      <p>
        De mayor a menor tasa estimada. El orden depende solo de la forma del modelo: la tasa media y el contraste
        cambian cuántos créditos se esperan, no a quién se llama primero.
      </p>
      <div className="tabla"><table>
        <thead><tr>
          <th>Paso</th><th>Perfil</th><th>Avance de cuotas</th><th>Deuda en el banco</th>
          <th className="num">Tasa</th><th className="num">Clientes</th><th className="num">Créditos esperados</th>
          <th>Demanda acumulada</th>
        </tr></thead>
        <tbody>
          {c.pasos.map(({ perfil: i, paso, parte, acumDemanda }) => (
            <tr key={i} className={parte > 0 ? "llamada" : "fuera"}>
              <td>{paso}</td>
              <td>{d.perfiles[i]}{parte > 0 && parte < 1 ? " (en parte)" : ""}</td>
              <td>{filas[Math.floor(i / columnas.length)]}</td>
              <td>{columnas[i % columnas.length]}</td>
              <td className="num">{pct(c.t[i], 1)}</td>
              <td className="num">{fmt(d.clientes[i])}</td>
              <td className="num">{fmt(c.t[i] * d.clientes[i])}</td>
              <td><div className="barra" title={pct(acumDemanda)}>
                <i style={{ width: `${(100 * acumDemanda).toFixed(1)}%` }} />
              </div></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </section>
  );
}
