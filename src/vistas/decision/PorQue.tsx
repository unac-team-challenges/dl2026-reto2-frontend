import { porQue } from "../../analisis";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";

/** Por qué el perfil señalado tiene su probabilidad y por qué el plan lo llama o no. */
export function PorQue({ d, c, i }: { d: Datos; c: Campana; i: number }) {
  const [tasa, fila, columna, plan] = porQue(d, c.t, i, c.porPerfil.get(i)!);
  return (
    <section className="porque" aria-live="polite" aria-labelledby="t-porque" data-guia="porque">
      <p className="etiqueta">Por qué</p>
      <h3 id="t-porque">{d.perfiles[i]}</h3>
      <p>{tasa}</p>
      <ul>
        <li>{fila}</li>
        <li>{columna}</li>
      </ul>
      <p className="porque-plan">{plan}</p>
      <p className="nota">Señala otro perfil en la figura o en la lista para ver el suyo.</p>
    </section>
  );
}
