import { lazy, Suspense, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Asistente } from "./asistente/Asistente";
import { Cabecera } from "./Cabecera";
import { useCampana } from "./campana";
import type { Datos } from "./datos";
import { Guia } from "./guia/Guia";
import { marcarVista, yaVista } from "./guia/pasos";
import { Pestanas } from "./Pestanas";
import { Banco } from "./vistas/banco/Banco";
import { Decision } from "./vistas/decision/Decision";
import { Evidencia } from "./vistas/evidencia/Evidencia";
import { Resumen } from "./vistas/resumen/Resumen";

const cargar3D = () => import("./vistas/relieve/Relieve3D");
// three.js pesa: la primera pantalla no lo espera; se precarga al acercarse a la pestaña
const Relieve3D = lazy(cargar3D);

const VISTAS = [
  ["resumen", "Resumen"],
  ["decision", "Decidir"],
  ["relieve", "Explorar en 3D"],
  ["evidencia", "Cómo lo sabemos"],
  ["banco", "Llevarlo al banco"],
] as const;
type Vista = (typeof VISTAS)[number][0];

/** Cambio de pestaña con View Transitions (entrada y salida); sin soporte, cambia directo. */
function transicion(cambio: () => void) {
  if (!document.startViewTransition) return cambio();
  // Se salta si la ventana cambia de tamaño a mitad (girar el móvil): no es un error
  document.startViewTransition(() => flushSync(cambio)).ready.catch(() => {});
}

export default function App({ d }: { d: Datos }) {
  const c = useCampana(d);
  const [vista, setVista] = useState<Vista>("resumen");
  // El 3D queda montado tras la primera visita: desmontar el Canvas rompe las etiquetas Html de drei
  const [con3D, setCon3D] = useState(false);
  // Primera visita: la guía se abre una vez y queda marcada al abrirse (aunque se cierre la pestaña)
  const [guia, setGuia] = useState(false);
  useLayoutEffect(() => { if (!yaVista()) { marcarVista(); setGuia(true); } }, []);
  const k = VISTAS.findIndex(([id]) => id === vista);
  const ir = (v: Vista) => transicion(() => { setVista(v); if (v === "relieve") setCon3D(true); });

  return (
    <main>
      <Cabecera d={d} kicker={`0${k + 1} · ${VISTAS[k][1]}`} ayuda={() => setGuia(true)} />
      <Pestanas vistas={VISTAS} activa={vista} ir={ir} precargar={cargar3D} />
      <div className="vista" id="vista-resumen" role="tabpanel" aria-labelledby="tab-resumen"
        hidden={vista !== "resumen"}>
        <Resumen d={d} c={c} />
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
      {vista === "banco" && (
        <div className="vista" id="vista-banco" role="tabpanel" aria-labelledby="tab-banco">
          <Banco d={d} c={c} />
        </div>
      )}
      <Asistente d={d} c={c} vista={vista} />
      {guia && <Guia cerrar={() => setGuia(false)} />}
    </main>
  );
}
