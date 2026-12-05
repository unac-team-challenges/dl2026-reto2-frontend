import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { pct } from "../../formato";

/** Media de la tasa real del mes, ponderada por los clientes de prueba de cada perfil. */
const media = (t: number[], n: number[]) => t.reduce((a, v, i) => a + v * n[i], 0) / n.reduce((a, b) => a + b, 0);

/** "Cómo lo sabemos": lo comprobado, lo estimado, de dónde sale cada cifra y lo que no sabemos. */
export function Evidencia({ d, c }: { d: Datos; c: Campana }) {
  const ag = d.evidencia.agosto;
  const meses = Object.entries(d.historia);
  const alto = Math.max(...meses.map(([, t]) => media(t, d.clientes)));
  return (
    <div className="evidencia">
      <section>
        <h2>Comprobado en agosto</h2>
        <p>
          El mismo modelo, entrenado <strong>sin ver agosto</strong>, ordenó a los perfiles. Llamando al{" "}
          {ag.pct_clientes} % de los clientes captó el <strong>{ag.pct_demanda.toFixed(1)} %</strong> de los
          créditos reales. Al azar se capta el {ag.pct_clientes} %.
        </p>
        <div className="comparar" role="img" aria-label={`Modelo ${ag.pct_demanda} %, azar ${ag.pct_clientes} %`}>
          <span>Modelo</span><div className="barra"><i style={{ width: `${ag.pct_demanda}%` }} /></div>
          <b>{ag.pct_demanda.toFixed(1)} %</b>
          <span>Azar</span><div className="barra"><i className="azar" style={{ width: `${ag.pct_clientes}%` }} /></div>
          <b>{ag.pct_clientes} %</b>
        </div>
      </section>

      <section>
        <h2>Lo que no se puede predecir: el nivel del mes</h2>
        <p>
          La tasa media salta de un mes a otro. El orden de los perfiles se mantiene; el nivel no. Por eso el plan
          dice <em>a quién</em> llamar con seguridad y <em>cuántos créditos</em> con un rango.
        </p>
        <table>
          <thead><tr><th>Mes</th><th className="num">Tasa media real</th><th /></tr></thead>
          <tbody>
            {meses.map(([mes, t]) => {
              const m = media(t, d.clientes);
              return (
                <tr key={mes}>
                  <td>{mes}</td><td className="num">{pct(m, 1)}</td>
                  <td><div className="barra"><i style={{ width: `${(100 * m) / alto}%` }} /></div></td>
                </tr>
              );
            })}
            <tr className="llamada"><td>2025-10 (estimado)</td><td className="num">{pct(c.nivel, 1)}</td><td /></tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>De dónde sale cada cifra</h2>
        <p>Cada escenario es un envío a Kaggle, atado a un commit. La app lo reproduce con error ≤ 0.000001.</p>
        <table>
          <thead><tr><th>Escenario</th><th>Qué supone</th><th>md5 del CSV</th><th>Commit</th></tr></thead>
          <tbody>
            {Object.entries(d.escenarios).map(([k, e]) => (
              <tr key={k}>
                <td>{k}</td><td>{e.nombre}</td>
                <td><code>{d.procedencia[k]?.md5.slice(0, 12)}</code></td>
                <td><code>{d.procedencia[k]?.commit.slice(0, 7)}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="notas">
        <p><strong>Datos:</strong> solo tasas y número de clientes por perfil. Ningún dato de clientes sale de la
          máquina.</p>
        <p><strong>Límite:</strong> la ganancia de agosto se midió con una sola partición. Octubre puede salir con
          perfiles más parecidos entre sí (escenario 03) o con más demanda (05).</p>
      </section>
    </div>
  );
}
