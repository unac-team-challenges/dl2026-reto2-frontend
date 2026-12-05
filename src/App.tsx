import { lazy, Suspense, useState } from "react";
import { useCampana } from "./campana";
import type { Datos } from "./datos";
import { Decision } from "./vistas/decision/Decision";
import { Evidencia } from "./vistas/evidencia/Evidencia";

// three.js pesa: la primera pantalla no lo espera (React.lazy, docs/mvp/06-arquitectura.md)
const Relieve3D = lazy(() => import("./vistas/relieve/Relieve3D"));

const VISTAS = [
  ["decision", "Decidir"],
  ["relieve", "Explorar en 3D"],
  ["evidencia", "Cómo lo sabemos"],
] as const;
type Vista = (typeof VISTAS)[number][0];

export default function App({ d }: { d: Datos }) {
  const c = useCampana(d);
  const [vista, setVista] = useState<Vista>("decision");
  return (
    <main>
      <h1>¿A quién llamamos primero en octubre?</h1>
      <p className="bajada">
        Tasa estimada de clientes que recibirán un crédito de consumo en octubre, en cualquier entidad, para cada
        uno de los 20 perfiles. Elige cuántos clientes puede llamar el equipo y la página marca a qué perfiles
        llamar y en qué orden.
      </p>
      <nav className="vistas" role="tablist" aria-label="Vistas">
        {VISTAS.map(([id, nombre]) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={vista === id}
            aria-controls="vista" onClick={() => setVista(id)}>
            {nombre}
          </button>
        ))}
      </nav>
      <div id="vista" role="tabpanel" aria-labelledby={`tab-${vista}`}>
        {vista === "decision" && <Decision d={d} c={c} />}
        {vista === "relieve" && (
          <Suspense fallback={<p className="cargando">Cargando la vista 3D…</p>}>
            <Relieve3D d={d} c={c} />
          </Suspense>
        )}
        {vista === "evidencia" && <Evidencia d={d} c={c} />}
      </div>
    </main>
  );
}
