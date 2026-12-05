import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { fmt } from "@/lib/formato";
import "./banco.css";

/** Cómo pasa de demo a uso real: actualización, volumen, integración, uso responsable y piloto. */
export function Banco({ d, c }: { d: Datos; c: Campana }) {
  return (
    <div className="banco">
      <dl className="puntos" data-guia="puntos">
        <div>
          <dt>Cada mes</dt>
          <dd>Se reentrena con el corte nuevo y cada lista queda atada a su versión del código.</dd>
        </div>
        <div>
          <dt>Con más clientes</dt>
          <dd>Hoy ordena {fmt(c.total)} clientes en {d.perfiles.length} perfiles al instante y sin servidor.</dd>
        </div>
        <div>
          <dt>Con los sistemas del banco</dt>
          <dd>La lista sale en CSV para el marcador o el CRM; la app de escritorio la guarda con su huella SHA-256.</dd>
        </div>
        <div>
          <dt>Uso responsable</dt>
          <dd>Solo totales por perfil, ningún dato de un cliente. El banco filtra a quien no dio su consentimiento antes de llamar. Mide probabilidad, no causa.</dd>
        </div>
        <div>
          <dt>Antes de escalar</dt>
          <dd>Piloto de un mes: llamar a la mitad y comparar con la otra mitad.</dd>
        </div>
      </dl>
    </div>
  );
}
