type Props<T extends string> = {
  vistas: readonly (readonly [T, string])[]; activa: T; ir: (v: T) => void; precargar: () => void;
};

/** Pestañas de texto numeradas. El número es decorativo: el nombre accesible sigue siendo el de la vista. */
export function Pestanas<T extends string>({ vistas, activa, ir, precargar }: Props<T>) {
  return (
    <div className="vistas" role="tablist" aria-label="Vistas">
      {vistas.map(([id, nombre], k) => (
        <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={activa === id}
          aria-controls={`vista-${id}`} onClick={() => ir(id)} data-guia={id === "evidencia" ? "evidencia" : undefined}
          onPointerEnter={id === "relieve" ? precargar : undefined} onFocus={id === "relieve" ? precargar : undefined}>
          <span className="n-tab" aria-hidden="true">{String(k + 1).padStart(2, "0")}</span>
          {nombre}
        </button>
      ))}
    </div>
  );
}
