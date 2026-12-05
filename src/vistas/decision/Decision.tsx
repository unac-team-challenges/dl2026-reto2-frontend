import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { Lista } from "./Lista";
import { Matriz } from "./Matriz";
import { Panel } from "./Panel";

/** Vista por defecto (2D): decidir a quién llamar. Es la que va a las diapositivas. */
export function Decision({ d, c }: { d: Datos; c: Campana }) {
  return (
    <>
      <div className="tablero">
        <Matriz d={d} c={c} />
        <Panel d={d} c={c} />
      </div>
      <Lista d={d} c={c} />
    </>
  );
}
