import type { ReactNode } from "react";

/** Figura o tabla numerada: título arriba, fuente al pie. */
export function Figura({ n, tipo = "Fig.", titulo, pie, children }: {
  n: number; tipo?: "Fig." | "Tabla"; titulo: string; pie: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="ev-fig">
      <figcaption className="ev-fig-tit"><span className="ev-fig-n">{tipo} {n}</span>{titulo}</figcaption>
      {children}
      <p className="ev-pie">{pie}</p>
    </figure>
  );
}
