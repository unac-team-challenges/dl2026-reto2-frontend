import { molestias, molestiasAzar } from "../../analisis";
import type { Datos } from "../../datos";
import { pct } from "../../formato";

/** Prueba fuera de muestra en los 4 meses: el orden casi perfecto; el nivel, imposible de anticipar. */
export function Meses({ d }: { d: Datos }) {
  const cap = d.evidencia.capacidad;
  const meses = Object.entries(d.evidencia.meses);
  return (
    <section>
      <h2>El orden acierta en todos los meses; el nivel no se puede anticipar</h2>
      <p>
        Cada mes se predijo con el modelo entrenado <strong>sin ver ese mes</strong>. Llamando al {pct(cap)} de los
        clientes, la lista del modelo queda a 0.4 puntos o menos de la lista perfecta, julio incluido. Lo que salta
        de un mes a otro es la tasa media: por eso los créditos se dan como rango.
      </p>
      <div className="tabla"><table>
        <thead><tr>
          <th>Mes</th><th className="num">Tasa media real</th><th className="num">Modelo</th>
          <th className="num">Lista perfecta</th><th className="num">Azar</th>
          <th className="num">Llamadas sin interés por crédito</th>
        </tr></thead>
        <tbody>
          {meses.map(([mes, m]) => (
            <tr key={mes}>
              <td>{mes}</td>
              <td className="num">{pct(m.nivel, 1)}</td>
              <td className="num"><strong>{pct(m.modelo, 1)}</strong></td>
              <td className="num">{pct(m.perfecto, 1)}</td>
              <td className="num">{pct(cap)}</td>
              <td className="num">
                <strong>{molestias(cap, m.modelo * m.nivel).toFixed(1)}</strong> frente a {molestiasAzar(m.nivel).toFixed(1)}
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p className="nota">Fuente: ficha 500 §363 (forma 019, pliegues sin el mes) y niveles de cierre-kaggle.md.</p>
    </section>
  );
}
