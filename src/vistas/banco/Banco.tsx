import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { fmt } from "../../formato";

/** Cómo pasa de demo a uso real: actualización, volumen, integración, uso responsable y piloto. */
export function Banco({ d, c }: { d: Datos; c: Campana }) {
  return (
    <div className="banco">
      <h2>Cómo lo usaría el banco mañana</h2>
      <p className="bajada">Nada de esto pide un sistema nuevo: el cálculo cabe en una laptop y la salida es una lista
        que el equipo de llamadas ya sabe usar.</p>
      <dl className="puntos">
        <div>
          <dt>Cada mes</dt>
          <dd>Llega el corte nuevo de clientes, se reentrena el modelo y se regenera el archivo que lee la app. Cada
            lista queda atada a la versión del código que la produjo, para poder auditarla.</dd>
        </div>
        <div>
          <dt>Con más clientes</dt>
          <dd>Hoy ordena {fmt(c.total)} clientes en {d.perfiles.length} perfiles y rehace el plan al instante, en el
            navegador y sin servidor. Con diez veces más clientes, solo crece el entrenamiento mensual, no la app.</dd>
        </div>
        <div>
          <dt>Con los sistemas del banco</dt>
          <dd>La lista sale como CSV para el marcador telefónico o el CRM. Desde la app de escritorio se exporta con
            una huella SHA-256; también hay una herramienta de terminal y un conector para asistentes de IA, para
            automatizarlo.</dd>
        </div>
        <div>
          <dt>Uso responsable</dt>
          <dd>
            La app solo ve totales por perfil: ningún nombre, documento ni fila de un cliente. Mide probabilidad, no
            causa: que alguien esté en la lista no significa que la llamada lo convenza. Antes de llamar se filtra a
            quien no dio su consentimiento, y el uso de IA en el proyecto está declarado.
          </dd>
        </div>
        <div>
          <dt>Antes de escalar</dt>
          <dd>Piloto de un mes: la mitad de la lista se llama y la otra no. Si los llamados toman más créditos en este
            banco, se amplía a toda la cartera; si no, se ajusta la oferta antes de gastar más llamadas.</dd>
        </div>
      </dl>
    </div>
  );
}
