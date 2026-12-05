import type { Campana } from "@/hooks/campana";
import { fmt, pct } from "@/lib/formato";
import { useTween } from "@/lib/movimiento";

/** Resultado del plan. Las cifras se deslizan al cambiar un supuesto para que se vea el efecto. */
export function Kpis({ c }: { c: Campana }) {
  const captado = useTween(c.captado), llamados = useTween(c.llamados * c.total);
  const demanda = useTween(c.demanda), creditos = useTween(c.creditos), molestias = useTween(c.molestias);
  return (
    <div className="resultado" aria-live="polite" aria-atomic="true" data-guia="resultado">
      <p className="grande cifra">{pct(captado)}</p>
      <p>de los créditos de octubre, llamando a <strong>{fmt(llamados)}</strong> de {fmt(c.total)} clientes.</p>
      <dl className="kpis">
        <div>
          <dt>Créditos que capta tu plan</dt>
          <dd>≈ {fmt(creditos)}</dd>
          <dd className="rango">rango {fmt(c.rango[0])}–{fmt(c.rango[1])}, de ≈ {fmt(demanda)} en la cartera</dd>
        </div>
        <div>
          <dt>Llamadas sin interés por cada crédito</dt>
          <dd className="nuestro">{molestias.toFixed(1)}</dd>
          <dd className="rango">frente a {c.molestiasAzar.toFixed(1)} al azar</dd>
        </div>
      </dl>
    </div>
  );
}
