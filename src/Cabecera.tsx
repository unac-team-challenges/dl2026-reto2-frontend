import type { Datos } from "./datos";
import { Logo } from "./Logo";
import { BotonTema } from "./Tema";

type Props = { d: Datos; ayuda: () => void };

/** Cabecera tipo periódico: marca, línea de edición, ayuda y tema. */
export function Cabecera({ d, ayuda }: Props) {
  // «envio-06» → «06»: el modelo que la herramienta toma como centro
  const modelo = d.por_defecto.replace("envio-", "");
  return (
    <header className="cabecera">
      <div className="barra-sup">
        <p className="marca"><Logo /> Campaña</p>
        <p className="etiqueta edicion">Octubre 2025 · modelo {modelo}</p>
        <span className="acciones">
          <button type="button" className="ayuda" onClick={ayuda} aria-label="Ver la guía de nuevo"
            title="Ver la guía de nuevo">?</button>
          <BotonTema />
        </span>
      </div>
    </header>
  );
}

/** Titular de la pantalla: una conclusión, con la etiqueta de área y pantalla encima. */
export function Titular({ kicker }: { kicker: string }) {
  return (
      <div className="titular">
        <p className="etiqueta">{kicker}</p>
        <h1>Llama primero a quien ya avanzó sus cuotas y tiene su deuda en otros bancos</h1>
        <p className="bajada">
          Para cada uno de los 20 perfiles de clientes, la probabilidad de que tomen un crédito de consumo en octubre,
          en cualquier entidad. Di cuántos clientes puede llamar tu equipo: el plan marca a quién llamar, en qué
          orden y qué tan segura es la lista.
        </p>
      </div>
  );
}
