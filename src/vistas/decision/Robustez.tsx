import type { Campana } from "../../campana";

// Por debajo de 0.2 puntos de captación, equivocarse de escenario no cambia la decisión en la práctica
const UMBRAL = 0.002;

/** «A quién» es seguro: cuánto cuesta equivocarse de escenario con esta lista, a la capacidad elegida. */
export function Robustez({ c }: { c: Campana }) {
  const iguales = c.pruebas.filter((p) => p.mismaLista).length;
  const peor = Math.max(...c.pruebas.map((p) => p.costo));
  const segura = peor < UMBRAL;
  return (
    <div className={`robustez${segura ? "" : " incierta"}`} data-guia="robustez">
      <p className="sello">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={segura ? "M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z" : "M8 1 15 14H1zm-.8 5v4h1.6V6zm0 5v1.6h1.6V11z"} />
        </svg>
        {segura ? "A quién llamar casi no depende del escenario" : "A esta capacidad, la lista sí depende del escenario"}
      </p>
      <p>
        La lista es la misma en {iguales} de {c.pruebas.length} escenarios de octubre. Si el mes sale como el peor
        de ellos, esta lista capta <strong>{(100 * peor).toFixed(2)} puntos</strong> menos que la ideal.
      </p>
    </div>
  );
}
