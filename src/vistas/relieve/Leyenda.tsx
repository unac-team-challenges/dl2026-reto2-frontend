import { pct } from "../../formato";

/** Cómo leer el relieve: la escala de tono (de la tasa menor a la mayor) y la marca del plan. */
export function Leyenda({ lo, max }: { lo: number; max: number }) {
  return (
    <div className="rel-leyenda">
      <p className="rel-ley-t">Tasa de crédito por perfil</p>
      <div className="rel-escala" aria-hidden="true" />
      <p className="rel-ley-v"><span>{pct(lo, 1)}</span><span>{pct(max, 1)}</span></p>
      <p className="rel-ley-m"><i className="rel-sw-llamar" aria-hidden="true" />Sobre el plano: a quién llama el plan en octubre</p>
    </div>
  );
}
