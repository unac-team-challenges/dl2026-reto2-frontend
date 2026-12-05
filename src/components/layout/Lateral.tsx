import { type ReactNode, useEffect, useRef } from "react";
import { Logo } from "./Logo";
import "./lateral.css";

type Props = {
  areas: readonly { slug: string; nombre: string }[];
  /** Posición del área activa. */
  activa: number;
  elegir: (k: number) => void;
  /** Las pantallas del área activa (un `Pestanas`). */
  children: ReactNode;
  /** Pantallas angostas: la barra es un cajón que se abre con el botón de la cabecera. */
  compacto: boolean;
  abierto: boolean;
  cerrar: () => void;
};

/** Barra lateral fija: marca y áreas del banco; bajo el área activa, sus pantallas. En <960 px es un cajón. */
export function Lateral({ areas, activa, elegir, children, compacto, abierto, cerrar }: Props) {
  const nav = useRef<HTMLElement>(null);
  const oculto = compacto && !abierto;
  useEffect(() => {
    if (!compacto || !abierto) return;
    // Al abrir el cajón el foco entra a la navegación; Esc lo cierra (la cabecera recupera el foco)
    nav.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [compacto, abierto, cerrar]);
  return (
    <>
      <button type="button" className={`lateral-velo${compacto && abierto ? " visible" : ""}`} onClick={cerrar}
        tabIndex={-1} aria-label="Cerrar el menú" />
      <aside className={`lateral${abierto ? " abierto" : ""}`} id="lateral" inert={oculto}>
        <p className="marca"><Logo /> DataBank</p>
        <nav ref={nav} aria-label="Áreas del banco" data-guia={compacto ? undefined : "areas"}>
          {areas.map((a, k) => (
            <div className="grupo" key={a.slug}>
              <button type="button" className="area" aria-pressed={k === activa} onClick={() => elegir(k)}>
                {a.nombre}
                <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
              </button>
              {k === activa && children}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
