import { lazy, Suspense, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Asistente } from "./asistente/Asistente";
import { Cabecera, Titular } from "./Cabecera";
import { useCampana } from "./campana";
import type { Datos } from "./datos";
import { Guia } from "./guia/Guia";
import { marcarVista, yaVista } from "./guia/pasos";
import { Pestanas } from "./Pestanas";
import { Banco } from "./vistas/banco/Banco";
import { Decision } from "./vistas/decision/Decision";
import { Evidencia } from "./vistas/evidencia/Evidencia";
import { Llamadas } from "./vistas/llamadas/Llamadas";
import { Resumen } from "./vistas/resumen/Resumen";

const cargar3D = () => import("./vistas/relieve/Relieve3D");
// three.js pesa: la primera pantalla no lo espera; se precarga al acercarse a la pestaña
const Relieve3D = lazy(cargar3D);

/** Nombre en el menú, título corto y, solo en Resumen, la bajada con la idea central. */
const VISTAS = {
  resumen: {
    nombre: "Resumen", titulo: "Llama primero a quien ya avanzó sus cuotas y tiene su deuda en otros bancos",
    bajada: "20 perfiles de clientes, ordenados por su probabilidad de tomar un crédito de consumo en octubre. "
      + "Mueve cuántos puede llamar tu equipo y el plan se rehace.",
  },
  decision: { nombre: "Decidir", titulo: "A quién llamar y en qué orden" },
  llamadas: { nombre: "Centro de llamadas", titulo: "Cuántos agentes necesitas" },
  relieve: { nombre: "Explorar en 3D", titulo: "La cartera en 3D, de mayo a octubre" },
  evidencia: { nombre: "Cómo lo sabemos", titulo: "Cómo sabemos que funciona" },
  banco: { nombre: "Llevarlo al banco", titulo: "Cómo lo usaría el banco mañana" },
} satisfies Record<string, { nombre: string; titulo: string; bajada?: string }>;
type Vista = keyof typeof VISTAS;

/** Cada área del banco ve solo sus pantallas; la primera es la que se abre al elegirla. */
const AREAS: { nombre: string; vistas: Vista[] }[] = [
  // Dentro de un área nada se repite: Resumen ya trae el 3D y las cifras; el centro de llamadas ya trae la lista
  { nombre: "Gerencia", vistas: ["resumen", "evidencia"] },
  { nombre: "Campañas", vistas: ["decision", "relieve"] },
  { nombre: "Centro de llamadas", vistas: ["llamadas"] },
  { nombre: "Riesgos", vistas: ["evidencia", "decision"] },
  { nombre: "Legal y tecnología", vistas: ["banco", "evidencia"] },
];

/** Cambio de pestaña con View Transitions (entrada y salida); sin soporte, cambia directo. */
function transicion(cambio: () => void) {
  if (!document.startViewTransition) return cambio();
  // Se salta si la ventana cambia de tamaño a mitad (girar el móvil): no es un error
  document.startViewTransition(() => flushSync(cambio)).ready.catch(() => {});
}

export default function App({ d }: { d: Datos }) {
  const c = useCampana(d);
  const [area, setArea] = useState(AREAS[0]);
  const [vista, setVista] = useState<Vista>("resumen");
  // El 3D queda montado tras la primera visita: desmontar el Canvas rompe las etiquetas Html de drei
  const [con3D, setCon3D] = useState(false);
  // Primera visita: la guía se abre una vez y queda marcada al abrirse (aunque se cierre la pestaña)
  const [guia, setGuia] = useState(false);
  useLayoutEffect(() => { if (!yaVista()) { marcarVista(); setGuia(true); } }, []);
  const pestanas = area.vistas.map((v) => [v, VISTAS[v].nombre] as const);
  const k = area.vistas.indexOf(vista);
  const ir = (v: Vista) => transicion(() => { setVista(v); if (v === "relieve") setCon3D(true); });
  const elegirArea = (a: (typeof AREAS)[number]) => transicion(() => {
    setArea(a); setVista(a.vistas[0]); if (a.vistas[0] === "relieve") setCon3D(true);
  });

  return (
    <div className="app">
      <Cabecera d={d} ayuda={() => setGuia(true)} />
      <nav className="areas" aria-label="Áreas del banco" data-guia="areas">
        {AREAS.map((a) => (
          <button key={a.nombre} type="button" aria-pressed={a === area} onClick={() => elegirArea(a)}>{a.nombre}</button>
        ))}
      </nav>
      <div className="cuerpo">
      <Pestanas vistas={pestanas} activa={vista} ir={ir} precargar={cargar3D} />
      <main>
      <Titular kicker={`${area.nombre} · 0${k + 1} ${VISTAS[vista].nombre}`} {...VISTAS[vista]} />
      <div className="vista" id="vista-resumen" role="tabpanel" aria-labelledby="tab-resumen"
        hidden={vista !== "resumen"}>
        <Resumen d={d} c={c} activo={vista === "resumen"} />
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
      {vista === "llamadas" && (
        <div className="vista" id="vista-llamadas" role="tabpanel" aria-labelledby="tab-llamadas">
          <Llamadas d={d} c={c} />
        </div>
      )}
      {vista === "banco" && (
        <div className="vista" id="vista-banco" role="tabpanel" aria-labelledby="tab-banco">
          <Banco d={d} c={c} />
        </div>
      )}
      </main>
      </div>
      <Asistente d={d} c={c} vista={vista} />
      {guia && <Guia cerrar={() => setGuia(false)} />}
    </div>
  );
}
