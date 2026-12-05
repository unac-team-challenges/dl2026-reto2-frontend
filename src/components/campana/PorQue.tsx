import type { Campana } from "@/hooks/campana";
import { porQue } from "@/lib/analisis";
import type { Datos } from "@/lib/datos";

/** Detalle desplegable de un perfil: tres motivos separados y la decisión del plan al final. */
export function PorQue({ d, c, i, id }: { d: Datos; c: Campana; i: number; id: string }) {
  const { motivos, plan } = porQue(d, c.t, i, c.porPerfil.get(i)!);
  return (
    <div className="porque" id={id}>
      <dl>
        {motivos.map((m) => (
          <div key={m.titulo}>
            <dt className="etiqueta">{m.titulo}</dt>
            <dd>{m.texto}</dd>
          </div>
        ))}
      </dl>
      <p className="porque-plan">{plan}</p>
    </div>
  );
}
