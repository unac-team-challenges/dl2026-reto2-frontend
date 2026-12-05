import { pct } from "@/lib/formato";

/** Cómo leer el relieve: la escala de tono (de la tasa menor a la mayor). */
export function Leyenda({ lo, max }: { lo: number; max: number }) {
  return (
    <div className="rel-leyenda">
      <p className="rel-ley-t">Tasa de crédito por perfil</p>
      <div className="rel-escala" aria-hidden="true" />
      <p className="rel-ley-v"><span>{pct(lo, 1)}</span><span>{pct(max, 1)}</span></p>
    </div>
  );
}

/** Clave de color sobre el lienzo, para entenderlo de un vistazo: qué es el coral, qué es el verde y qué es la altura. */
export function ClaveColores({ hayPlan }: { hayPlan: boolean }) {
  return (
    <ul className="rel-clave">
      {hayPlan && <li><i className="rel-sw-llamar" aria-hidden="true" />Llama el plan en octubre</li>}
      <li><i className="rel-sw-verde" aria-hidden="true" />{hayPlan ? "No entra al corte" : "Más oscuro = más probable"}</li>
      <li><span className="rel-flecha" aria-hidden="true">↑</span>Altura = probabilidad de tomar un crédito</li>
    </ul>
  );
}

/** Qué es cada eje, en una esquina del lienzo: las etiquetas de filas van a la derecha y las de columnas al frente. */
export function TitulosEjes() {
  return (
    <p className="rel-ejes-t">
      <span>Columnas: deuda en el banco</span>
      <span>Filas: avance de cuotas</span>
    </p>
  );
}
