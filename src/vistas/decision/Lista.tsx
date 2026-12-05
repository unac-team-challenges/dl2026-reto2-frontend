import { useRef, useState } from "react";
import { acumulado, porQue } from "../../analisis";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { fmt, pct } from "../../formato";
import { useFlip } from "../../movimiento";
import type { Foco } from "./Decision";

/** Orden de llamada. Por defecto solo los perfiles que se llaman: la lista corta es la decisión. */
/** `sufijo` separa los id cuando la lista se monta en dos pantallas a la vez. */
export function Lista({ d, c, foco, sufijo = "" }: { d: Datos; c: Campana; foco: Foco; sufijo?: string }) {
  const [todos, setTodos] = useState(false);
  const cuerpo = useRef<HTMLTableSectionElement>(null);
  const { filas, columnas } = d.matriz;
  const fuera = c.pasos.filter((s) => s.parte === 0).length;
  const visibles = todos ? c.pasos : c.pasos.filter((s) => s.parte > 0);
  useFlip(cuerpo, visibles.map((s) => s.perfil).join());
  const acum = acumulado(c.t, d.clientes, c.pasos.map((s) => s.perfil));
  return (
    <section className="lista" aria-labelledby={`t-lista${sufijo}`}>
      <h2 id={`t-lista${sufijo}`}>Orden de llamada</h2>
      <p>De mayor a menor probabilidad. Cambiar la tasa media o γ cambia cuántos créditos se esperan, no el orden.</p>
      <div className="tabla"><table>
        <thead><tr>
          <th>Paso</th><th>Perfil</th><th className="opc">Avance de cuotas</th><th className="opc">Deuda en el banco</th>
          <th className="num">Probabilidad</th><th className="num">Clientes</th><th className="num">Créditos esperados</th>
          <th>Demanda acumulada</th>
        </tr></thead>
        <tbody ref={cuerpo}>
          {visibles.map(({ perfil: i, paso, parte }) => (
            <tr key={i} data-k={i} id={`fila-${i}${sufijo}`} title={porQue(d, c.t, i, { paso, parte }).join(" ")}
              className={`${parte > 0 ? "llamada" : "fuera"}${foco.perfil === i ? " foco" : ""}`}
              onPointerEnter={() => foco.set(i)} onPointerLeave={() => foco.set(null)}>
              <td><span className="insignia">{paso}</span></td>
              <td>{d.perfiles[i]}{parte > 0 && parte < 1 ? ` (${pct(parte)} del perfil)` : ""}</td>
              <td className="opc">{filas[Math.floor(i / columnas.length)]}</td>
              <td className="opc">{columnas[i % columnas.length]}</td>
              <td className="num">{pct(c.t[i], 1)}</td>
              <td className="num">{fmt(d.clientes[i] * (parte > 0 ? parte : 1))}</td>
              <td className="num">{fmt(c.t[i] * d.clientes[i] * (parte > 0 ? parte : 1))}</td>
              <td><div className="barra" title={`${pct(acum[paso - 1])} de los créditos del mes`}>
                <i style={{ transform: `scaleX(${acum[paso - 1]})` }} />
              </div></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {fuera > 0 && (
        <button type="button" className="mas" aria-expanded={todos} onClick={() => setTodos(!todos)}>
          {todos ? "Ver solo los que se llaman" : `Ver también los ${fuera} perfiles que no se llaman`}
        </button>
      )}
    </section>
  );
}
