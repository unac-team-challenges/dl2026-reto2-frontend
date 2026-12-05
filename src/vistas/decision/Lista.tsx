import { Fragment, useRef, useState } from "react";
import { acumulado } from "../../analisis";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { fmt, pct } from "../../formato";
import { useFlip } from "../../movimiento";
import type { Foco } from "./Decision";
import { PorQue } from "./PorQue";

/** Orden de llamada. Por defecto solo los perfiles que se llaman: la lista corta es la decisión. */
/** `sufijo` separa los id cuando la lista se monta en dos pantallas a la vez. */
export function Lista({ d, c, foco, sufijo = "" }: { d: Datos; c: Campana; foco: Foco; sufijo?: string }) {
  const [todos, setTodos] = useState(false);
  const cuerpo = useRef<HTMLTableSectionElement>(null);
  const { filas, columnas } = d.matriz;
  const fuera = c.pasos.filter((s) => s.parte === 0 && s.perfil !== foco.abierto).length;
  // El perfil con su «por qué» abierto se ve aunque no se llame
  const visibles = todos ? c.pasos : c.pasos.filter((s) => s.parte > 0 || s.perfil === foco.abierto);
  // El detalle abierto también mueve las filas de abajo: entra en la clave para medir de nuevo
  useFlip(cuerpo, `${visibles.map((s) => s.perfil).join()}|${foco.abierto}`);
  const acum = acumulado(c.t, d.clientes, c.pasos.map((s) => s.perfil));
  return (
    <section className="lista" aria-labelledby={`t-lista${sufijo}`}>
      <h2 id={`t-lista${sufijo}`} tabIndex={-1}>Orden de llamada</h2>
      <div className="tabla"><table>
        <thead><tr>
          <th>Paso</th><th>Perfil</th><th className="opc">Avance de cuotas</th><th className="opc">Deuda en el banco</th>
          <th className="num">Probabilidad</th><th className="num">Clientes</th><th className="num">Créditos esperados</th>
          <th>Demanda acumulada</th>
        </tr></thead>
        <tbody ref={cuerpo}>
          {visibles.map(({ perfil: i, paso, parte }) => {
            const abierto = foco.abierto === i, detalle = `porque-${i}${sufijo}`;
            return (
            <Fragment key={i}>
            <tr data-k={i} id={`fila-${i}${sufijo}`}
              className={`${parte > 0 ? "llamada" : "fuera"}${foco.perfil === i ? " foco" : ""}`}
              onPointerEnter={() => foco.set(i)} onPointerLeave={() => foco.set(null)}>
              <td><span className="insignia">{paso}</span></td>
              <td>
                <button type="button" className="desplegar" aria-expanded={abierto}
                  aria-controls={abierto ? detalle : undefined} onClick={() => {
                    foco.abrir(abierto ? null : i);
                    // Un perfil que no se llama sale de la lista al cerrarlo: el foco vuelve al título de la lista
                    if (abierto && parte === 0) document.getElementById(`t-lista${sufijo}`)?.focus();
                  }}>
                  {d.perfiles[i]}<span className="sr"> · por qué</span>
                </button>
                {parte > 0 && parte < 1 && <small className="parte"> {pct(parte)} del perfil</small>}
              </td>
              <td className="opc">{filas[Math.floor(i / columnas.length)]}</td>
              <td className="opc">{columnas[i % columnas.length]}</td>
              <td className="num">{pct(c.t[i], 1)}</td>
              <td className="num">{fmt(d.clientes[i] * (parte > 0 ? parte : 1))}</td>
              <td className="num">{fmt(c.t[i] * d.clientes[i] * (parte > 0 ? parte : 1))}</td>
              <td><div className="barra" title={`${pct(acum[paso - 1])} de los créditos del mes`}>
                <i style={{ transform: `scaleX(${acum[paso - 1]})` }} />
              </div></td>
            </tr>
            {abierto && (
              <tr className="detalle" data-k={`d${i}`}>
                <td colSpan={8}><PorQue d={d} c={c} i={i} id={detalle} /></td>
              </tr>
            )}
            </Fragment>
            );
          })}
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
