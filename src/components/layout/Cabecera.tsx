import { useServicio } from "@/hooks/servicio";
import type { Datos } from "@/lib/datos";
import { Logo } from "./Logo";
import { BotonTema } from "./Tema";
import "./cabecera.css";

type Props = { d: Datos; ayuda: () => void };

/** Cabecera tipo periódico: marca, línea de edición, ayuda y tema. */
export function Cabecera({ d, ayuda }: Props) {
  // «envio-06» → «06»: el modelo que la herramienta toma como centro
  const modelo = d.por_defecto.replace("envio-", "");
  const servicio = useServicio();
  return (
    <header className="cabecera">
      <div className="barra-sup">
        <p className="marca"><Logo /> DataBank</p>
        <p className="etiqueta edicion">Octubre 2025 · modelo {modelo}</p>
        <span className="acciones">
          <span className="etiqueta servicio" data-estado={servicio} role="status"
            title="Servicio local de consultas. Sin él, la web sigue con sus cifras.">
            Servicio {servicio}
          </span>
          <button type="button" className="ayuda" onClick={ayuda} aria-label="Ver la guía de nuevo"
            title="Ver la guía de nuevo">?</button>
          <BotonTema />
        </span>
      </div>
    </header>
  );
}

/** Titular de la pantalla: una conclusión, con la etiqueta de área y pantalla encima. */
export function Titular({ kicker, titulo, portada }: { kicker: string; titulo: string; portada: boolean }) {
  return (
      <div className="titular">
        <p className="etiqueta">{kicker}</p>
        <h1>{titulo}</h1>
        {portada && <p className="bajada">20 perfiles de clientes, ordenados por su probabilidad de tomar un crédito
          de consumo en octubre. Mueve cuántos puede llamar tu equipo y el plan se rehace.</p>}
      </div>
  );
}
