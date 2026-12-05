import { molestias, molestiasAzar } from "@/lib/analisis";
import type { Datos } from "@/lib/datos";
import { pct } from "@/lib/formato";
import { Detalle } from "./Detalle";
import { Figura } from "./Figura";
import { GraficoMeses } from "./GraficoMeses";

const FUENTE = "ficha 500 §363 (forma 019, pliegues sin el mes) y niveles de cierre-kaggle.md.";

/** Prueba fuera de muestra en los 4 meses: el orden casi perfecto; el nivel, imposible de anticipar. */
export function Meses({ d }: { d: Datos }) {
  const cap = d.evidencia.capacidad;
  const meses = Object.entries(d.evidencia.meses);
  return (
    <section className="ev-sec" data-guia="meses">
      <div className="ev-texto">
        <p className="ev-etiqueta">A · Fuera de muestra</p>
        <h2>El orden acierta en todos los meses; el nivel no se puede anticipar</h2>
        <p>Llamando al {pct(cap)}, la lista queda a 0.4 puntos o menos de la perfecta, mes a mes.</p>
      </div>
      <div className="ev-lado">
        <Figura n={1} titulo={`Demanda captada al llamar al ${pct(cap)} de los clientes, con el mes sin verlo`}
          pie={<>Fuente: {FUENTE} «Nivel» es la tasa media real del mes.</>}>
          <GraficoMeses d={d} />
        </Figura>
      </div>
      <div className="ev-ancho">
        <Detalle>
        <p className="ev-mas">
          Cada mes se predijo con el modelo entrenado <strong>sin ver ese mes</strong>. Llamando al {pct(cap)} de los
          clientes, la lista del modelo queda a 0.4 puntos o menos de la lista perfecta, julio incluido. Lo que salta
          de un mes a otro es la tasa media: por eso los créditos se dan como rango.
        </p>
        <Figura n={1} tipo="Tabla" titulo="Los mismos cuatro meses, con la molestia por crédito"
          pie={<>Fuente: {FUENTE} Última columna: llamadas a quien no quería el crédito por cada crédito colocado.</>}>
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
        </Figura>
        </Detalle>
      </div>
    </section>
  );
}
