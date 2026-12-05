import type { Datos } from "../../datos";

const f6 = (x: number) => x.toFixed(6);

/** Cada escenario es un envío real: puntaje público, privado y procedencia (md5 + commit). */
export function Kaggle({ d }: { d: Datos }) {
  const filas = Object.entries(d.escenarios).sort(([, a], [, b]) => a.mae_privado - b.mae_privado);
  const { privado_primero: primero, privado_decimo: decimo } = d.kaggle;
  return (
    <section>
      <h2>Lo que dijo Kaggle (error menor = mejor)</h2>
      <p>
        El ranking público usaba solo 6 perfiles y engañaba: nuestro mejor público fue de los peores en privado. El{" "}
        <strong>centro del modelo ({d.por_defecto})</strong> marcó {f6(d.escenarios[d.por_defecto].mae_privado)} en
        privado, mejor que el 1.º de la competencia ({f6(primero)}). Era el centro desde el 3 dic (tag envio-06), pero no
        lo marcamos como final: elegimos cubrir escenarios.
      </p>
      <div className="tabla"><table>
        <thead><tr>
          <th>Escenario</th><th>Qué supone</th><th className="num">Público</th><th className="num">Privado</th>
          <th>Final</th><th>md5 · commit</th>
        </tr></thead>
        <tbody>
          {filas.map(([k, e]) => (
            <tr key={k} className={e.mae_privado <= primero ? "llamada" : ""}>
              <td>{k}</td><td>{e.nombre}</td>
              <td className="num">{f6(e.mae_publico)}</td>
              <td className="num"><strong>{f6(e.mae_privado)}</strong></td>
              <td>{e.final ? "marcado" : "—"}</td>
              <td><code>{d.procedencia[k]?.md5.slice(0, 8)} · {d.procedencia[k]?.commit.slice(0, 7)}</code></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p className="nota">
        Resaltados: mejor que el 1.º del reto. Clasificaban a la final los menores a {f6(decimo)}. La app reproduce
        cada envío con error ≤ 0.000001.
      </p>
    </section>
  );
}
