import type { Datos } from "../../datos";
import { Figura } from "./Figura";

const f6 = (x: number) => x.toFixed(6);
const num = (k: string) => k.replace("envio-", "");

/** Puesto con los tres finales marcados. Fuente: envios/registro.md, sección «Resultado privado» («puesto 12.º con
 *  0.005530»). datos.json no lo trae, por eso es una constante: si cambia el registro, cambia aquí. */
const PUESTO_FINALES = 12;

/** Cada escenario es un envío real: puntaje público, privado y procedencia (md5 + commit). */
export function Kaggle({ d }: { d: Datos }) {
  const filas = Object.entries(d.escenarios).sort(([, a], [, b]) => a.mae_privado - b.mae_privado);
  const { privado_primero: primero, privado_decimo: corte } = d.kaggle;
  // Las filas ya vienen de menor a mayor error: el primer final marcado es el mejor de los finales.
  const finales = filas.filter(([, e]) => e.final);
  const [kMejor, mejor] = finales[0] ?? filas[0];
  const centro = d.escenarios[d.por_defecto];
  const listaFinales = finales.map(([k]) => num(k)).sort().join(", ").replace(/, (\d+)$/, " y $1");
  return (
    <section className="ev-sec">
      <div className="ev-texto">
        <p className="ev-etiqueta">C · Resultado en Kaggle</p>
        <h2>Lo que dijo Kaggle: el centro del modelo sí clasificaba; los finales que marcamos, no</h2>
        <p className="ev-lead">
          Con los tres finales marcados ({listaFinales}) quedamos {PUESTO_FINALES}.º; el mejor, el {num(kMejor)}, sacó{" "}
          {f6(mejor.mae_privado)} y el corte del 10.º era {f6(corte)}. El centro del modelo ({num(d.por_defecto)}), que
          no marcamos, sacó {f6(centro.mae_privado)}{centro.mae_privado < primero && " y habría sido 1.º"}.
        </p>
        <p>
          El ranking público usaba solo 6 perfiles y engañaba: nuestro mejor público fue de los peores en privado. El {num(d.por_defecto)} era el
          centro del modelo desde el 3 dic (tag envio-06), pero no lo marcamos como final: elegimos cubrir escenarios.
        </p>
      </div>
      <div className="ev-lado ev-cifras">
        <div className="ev-cifra">
          <p className="ev-num">{PUESTO_FINALES}.º</p>
          <p className="ev-ley">Puesto con los finales {listaFinales}</p>
        </div>
        <div className="ev-cifra">
          <p className="ev-num">{f6(mejor.mae_privado)}</p>
          <p className="ev-ley">Mejor final ({num(kMejor)}); el corte del 10.º era {f6(corte)}</p>
        </div>
        <div className="ev-cifra">
          <p className="ev-num llamar">{f6(centro.mae_privado)}</p>
          <p className="ev-ley">Centro ({num(d.por_defecto)}), no marcado; el 1.º del reto: {f6(primero)}</p>
        </div>
      </div>
      <div className="ev-ancho">
        <Figura n={2} tipo="Tabla" titulo="Los envíos reales: error menor = mejor"
          pie={<>Fuente: envios/registro.md, «Resultado privado». Resaltados: mejor que el 1.º del reto. Clasificaban a la
            final los de {f6(corte)} o menos. La app reproduce cada envío con error ≤ 0.000001.</>}>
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
        </Figura>
      </div>
    </section>
  );
}
