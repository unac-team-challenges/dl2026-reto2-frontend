import type { useAnimacion } from "./useAnimacion";

export const ESTIMADO = "2025-10";
export const etiquetaMes = (m: string) => (m === ESTIMADO ? "2025-10 estimado" : m);

/** Mes elegido como segmentos de texto con subrayado, y ▶ para recorrer de mayo a octubre. */
export function SelectorMes({ meses, a }: { meses: string[]; a: ReturnType<typeof useAnimacion> }) {
  return (
    <fieldset className="relieve-meses">
      <legend className="sr">Mes</legend>
      {meses.map((m, i) => (
        <button key={m} type="button" aria-pressed={i === a.idx} onClick={() => a.elegir(i)}>
          {etiquetaMes(m)}
        </button>
      ))}
      <button type="button" className="rel-jugar" onClick={a.jugar} disabled={a.jugando || a.reducir}
        title={a.reducir ? "Animación desactivada: el sistema pide reducir el movimiento" : undefined}>
        ▶ Animar de mayo a octubre
      </button>
    </fieldset>
  );
}
