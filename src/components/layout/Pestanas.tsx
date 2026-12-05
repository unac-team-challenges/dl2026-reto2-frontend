import { Icono } from "./iconos";

type Props<T extends string> = {
  vistas: readonly (readonly [T, string])[]; activa: T; ir: (v: T) => void; precargar: () => void;
};

/** Pantallas de un área, en vertical bajo su encabezado de la barra lateral. Marca la activa con la raya de «llamar». */
export function Pestanas<T extends string>({ vistas, activa, ir, precargar }: Props<T>) {
  return (
    <div className="vistas" role="tablist" aria-label="Pantallas del área" aria-orientation="vertical">
      {vistas.map(([id, nombre]) => (
        <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={activa === id}
          aria-controls={`vista-${id}`} onClick={() => ir(id)}
          onPointerEnter={id === "relieve" ? precargar : undefined} onFocus={id === "relieve" ? precargar : undefined}>
          <Icono nombre={id} />
          {nombre}
        </button>
      ))}
    </div>
  );
}
