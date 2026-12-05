import { useState } from "react";
import { flushSync } from "react-dom";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { reducirMovimiento } from "@/lib/movimiento";
import { Lista } from "./Lista";
import { Matriz } from "./Matriz";
import { Panel } from "./Panel";

/** Perfil señalado (se resalta en la matriz y en la lista) y perfil con su «por qué» desplegado en la lista. */
export type Foco = {
  perfil: number | null; set: (i: number | null) => void; ir: (i: number) => void;
  abierto: number | null; abrir: (i: number | null) => void;
};

/** Vista por defecto (2D): decidir a quién llamar. Es la que va a las diapositivas. */
export function Decision({ d, c }: { d: Datos; c: Campana }) {
  const [perfil, set] = useState<number | null>(null);
  const [abierto, abrir] = useState<number | null>(null);
  // Clic en una celda: despliega su «por qué» en la lista y lleva hasta ahí
  const ir = (i: number) => {
    flushSync(() => abrir(i));
    const fila = document.getElementById(`fila-${i}`);
    fila?.scrollIntoView({ block: "center", behavior: reducirMovimiento() ? "auto" : "smooth" });
    const resalte = getComputedStyle(document.documentElement).getPropertyValue("--llamar-suave");
    fila?.animate([{ backgroundColor: resalte }, { backgroundColor: "transparent" }], { duration: 1200 });
  };
  const foco: Foco = { perfil, set, ir, abierto, abrir };
  return (
    <>
      <div className="tablero">
        <Matriz d={d} c={c} foco={foco} />
        <Panel d={d} c={c} />
      </div>
      <Lista d={d} c={c} foco={foco} />
    </>
  );
}
