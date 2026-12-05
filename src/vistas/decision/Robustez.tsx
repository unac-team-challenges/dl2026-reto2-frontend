import type { Campana } from "../../campana";

/** «A quién» es seguro: cuánto cuesta equivocarse de escenario con esta lista. */
export function Robustez({ c }: { c: Campana }) {
  const iguales = c.pruebas.filter((p) => p.mismaLista).length;
  const peor = Math.max(...c.pruebas.map((p) => p.costo));
  return (
    <div className="robustez">
      <p className="sello">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z" /></svg>
        A quién llamar no depende del escenario
      </p>
      <p>
        La lista es la misma en {iguales} de {c.pruebas.length} escenarios de octubre. Si el mes sale como el peor
        de ellos, esta lista capta solo <strong>{(100 * peor).toFixed(2)} puntos</strong> menos que la ideal.
      </p>
    </div>
  );
}
