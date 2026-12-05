import type { ReactNode } from "react";

/** Respaldo plegado: a la vista queda lo esencial (título y figura); el texto largo y las tablas, al abrir. */
export function Detalle({ children }: { children: ReactNode }) {
  return <details className="plegable ev-detalle"><summary>Ver detalle</summary>{children}</details>;
}
