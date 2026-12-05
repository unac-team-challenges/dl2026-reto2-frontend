import { useState } from "react";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { reducirMovimiento } from "../../movimiento";
import { Lista } from "./Lista";
import { Matriz } from "./Matriz";
import { Panel } from "./Panel";
import { PorQue } from "./PorQue";

/** Perfil señalado: se resalta a la vez en la matriz y en la lista. */
export type Foco = { perfil: number | null; set: (i: number | null) => void; ir: (i: number) => void };

/** Vista por defecto (2D): decidir a quién llamar. Es la que va a las diapositivas. */
export function Decision({ d, c }: { d: Datos; c: Campana }) {
  const [perfil, setPerfil] = useState<number | null>(null);
  // El recuadro «Por qué» se queda con el último perfil señalado; al abrir, el primero de la lista
  const [elegido, setElegido] = useState(c.pasos[0].perfil);
  const set = (i: number | null) => { setPerfil(i); if (i !== null) setElegido(i); };
  const ir = (i: number) => {
    const fila = document.getElementById(`fila-${i}`);
    fila?.scrollIntoView({ block: "center", behavior: reducirMovimiento() ? "auto" : "smooth" });
    const resalte = getComputedStyle(document.documentElement).getPropertyValue("--llamar-suave");
    fila?.animate([{ backgroundColor: resalte }, { backgroundColor: "transparent" }], { duration: 1200 });
  };
  const foco: Foco = { perfil, set, ir };
  return (
    <>
      <div className="tablero">
        <Matriz d={d} c={c} foco={foco} />
        <Panel d={d} c={c} />
        <PorQue d={d} c={c} i={elegido} />
      </div>
      <Lista d={d} c={c} foco={foco} />
    </>
  );
}
