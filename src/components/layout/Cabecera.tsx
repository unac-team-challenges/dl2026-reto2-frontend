import type { ReactNode, Ref } from "react";
import { useServicio } from "@/hooks/servicio";
import type { Datos } from "@/lib/datos";
import { BotonTema } from "./Tema";
import "./cabecera.css";

type Props = {
  d: Datos;
  ayuda: () => void;
  /** Título corto de la pantalla; en la portada (Resumen) el h1 es el titular y aquí va solo el nombre. */
  titulo: string;
  /** Área del banco, en versalitas sobre el título. */
  area: string;
  portada?: boolean;
  /** Botón de menú (solo se ve en pantallas angostas, donde la barra lateral pasa a cajón). */
  menu?: { abierto: boolean; alternar: () => void; boton: Ref<HTMLButtonElement>;
    /** La guía señala este botón (y no la barra lateral) cuando el menú está en cajón. */ guia: boolean };
  /** Slot de acciones de la pantalla (p. ej. exportar): va a la derecha, antes de la ayuda y el tema. */
  acciones?: ReactNode;
};

/** Barra superior fija del contenido: título de la pantalla, contexto (mes, modelo, servicio) y acciones. */
export function Cabecera({ d, ayuda, titulo, area, portada = false, menu, acciones }: Props) {
  // «envio-06» → «06»: el modelo que la herramienta toma como centro
  const modelo = d.por_defecto.replace("envio-", "");
  const servicio = useServicio();
  return (
    <header className="cabecera">
      {menu && (
        <button type="button" className="cab-menu" ref={menu.boton} onClick={menu.alternar} aria-expanded={menu.abierto}
          aria-controls="lateral" aria-label="Abrir el menú de áreas" data-guia={menu.guia ? "areas" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      )}
      <div className="cab-titulo">
        <p className="etiqueta">{area}</p>
        {portada ? <p className="cab-h">{titulo}</p> : <h1 className="cab-h">{titulo}</h1>}
      </div>
      <ul className="cab-chips" aria-label="Contexto de las cifras">
        <li className="chip" title="Octubre 2025">Oct 2025</li>
        <li className="chip" title={`Modelo ${modelo}: el centro de las cifras`}>Modelo {modelo}</li>
      </ul>
      <span className="chip servicio" data-estado={servicio} role="status"
        title="Servicio local de consultas. Sin él, la web sigue con sus cifras.">
        <span className="servicio-txt">Servicio {servicio}</span>
      </span>
      <div className="cab-acciones">
        <div className="cab-slot">{acciones}</div>
        <button type="button" className="ayuda" onClick={ayuda} aria-label="Ver la guía de nuevo"
          title="Ver la guía de nuevo">?</button>
        <BotonTema />
      </div>
    </header>
  );
}

/** Titular de la portada: la idea central de Resumen, a tamaño de panel. Las demás pantallas abren directo. */
export function Titular({ titulo }: { titulo: string }) {
  return (
    <div className="titular">
      <h1>{titulo}</h1>
      <p className="bajada">20 perfiles de clientes, ordenados por su probabilidad de tomar un crédito
        de consumo en octubre. Mueve cuántos puede llamar tu equipo y el plan se rehace.</p>
    </div>
  );
}
