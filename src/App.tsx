import { lazy, Suspense, useState } from "react";
import { flushSync } from "react-dom";
import { useCampana } from "./campana";
import type { Datos } from "./datos";
import { Logo } from "./Logo";
import { Decision } from "./vistas/decision/Decision";
import { Evidencia } from "./vistas/evidencia/Evidencia";

const cargar3D = () => import("./vistas/relieve/Relieve3D");
// three.js pesa: la primera pantalla no lo espera; se precarga al acercarse a la pestaña
const Relieve3D = lazy(cargar3D);

const VISTAS = [
  ["decision", "Decidir"],
  ["relieve", "Explorar en 3D"],
  ["evidencia", "Cómo lo sabemos"],
] as const;
type Vista = (typeof VISTAS)[number][0];

/** Cambio de pestaña con View Transitions (entrada y salida); sin soporte, cambia directo. */
function transicion(cambio: () => void) {
  if (!document.startViewTransition) return cambio();
  document.startViewTransition(() => flushSync(cambio));
}

export default function App({ d }: { d: Datos }) {
  const c = useCampana(d);
  const [vista, setVista] = useState<Vista>("decision");
  // El 3D queda montado tras la primera visita: desmontar el Canvas rompe las etiquetas Html de drei
  const [con3D, setCon3D] = useState(false);
  const ir = (v: Vista) => transicion(() => { setVista(v); if (v === "relieve") setCon3D(true); });

  return (
    <main>
      <header className="cabecera">
        <p className="marca"><Logo /> Campaña</p>
        <h1>Llama primero a quien ya avanzó sus cuotas y tiene su deuda en otros bancos</h1>
        <p className="bajada">
          Para cada uno de los 20 perfiles de clientes, la probabilidad de que tomen un crédito de consumo en octubre,
          en cualquier entidad. Di cuántos clientes puede llamar tu equipo: el plan marca a quién llamar, en qué
          orden y qué tan segura es la lista.
        </p>
      </header>
      <div className="vistas" role="tablist" aria-label="Vistas">
        {VISTAS.map(([id, nombre]) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={vista === id}
            aria-controls={`vista-${id}`} onClick={() => ir(id)}
            onPointerEnter={id === "relieve" ? cargar3D : undefined} onFocus={id === "relieve" ? cargar3D : undefined}>
            {nombre}
          </button>
        ))}
      </div>
      <div className="vista" id="vista-decision" role="tabpanel" aria-labelledby="tab-decision"
        hidden={vista !== "decision"}>
        <Decision d={d} c={c} />
      </div>
      {con3D && (
        <div className="vista" id="vista-relieve" role="tabpanel" aria-labelledby="tab-relieve"
          hidden={vista !== "relieve"}>
          <Suspense fallback={<p className="cargando">Cargando la vista 3D…</p>}>
            <Relieve3D d={d} c={c} activo={vista === "relieve"} />
          </Suspense>
        </div>
      )}
      {vista === "evidencia" && (
        <div className="vista" id="vista-evidencia" role="tabpanel" aria-labelledby="tab-evidencia">
          <Evidencia d={d} c={c} />
        </div>
      )}
    </main>
  );
}
