import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { pct } from "../../formato";
import { Celda } from "./Celda";
import type { Foco } from "./Decision";

/** Fig. 1: matriz 4 × 5 de perfiles. Tono = tasa, círculo = paso de llamada; la nota del margen señala la columna del 100 %. */
export function Matriz({ d, c, foco }: { d: Datos; c: Campana; foco: Foco }) {
  const { filas, columnas } = d.matriz;
  const lo = Math.min(...c.t), hi = Math.max(...c.t);
  return (
    <section className="matriz-caja figura" aria-labelledby="t-matriz" data-guia="matriz">
      <p className="etiqueta">Fig. 1</p>
      <h2 id="t-matriz" className="figura-titulo">Probabilidad de tomar un crédito en octubre, por perfil de cliente</h2>
      <div className="margen">
        <p className="anota">Columna del {columnas[columnas.length - 1]}: ya son tus clientes</p>
        <span className="anota-linea" aria-hidden="true" />
      </div>
      <div className="matriz">
        <div className="cab esquina">Avance de cuotas ↓</div>
        {columnas.map((col) => <div className="cab" key={col}>{col}</div>)}
        {filas.map((f, r) => [
          <div className="fila" key={f}>{f}</div>,
          ...columnas.map((col, k) => <Celda key={col} d={d} c={c} foco={foco} i={r * columnas.length + k} lo={lo} hi={hi} />),
        ])}
      </div>
      <div className="ejes"><span>← Casi toda su deuda en otros bancos</span><span>Toda su deuda en este banco →</span></div>
      <p className="pie-figura">
        Fuente: Data League 2026 · Reto 2; probabilidad que estima el modelo para octubre. El número en círculo es el
        orden de llamada. Toca un perfil para ver por qué.
        <span className="escala"><span>{pct(lo, 1)}</span><i /><span>{pct(hi, 1)}</span></span>
      </p>
    </section>
  );
}
