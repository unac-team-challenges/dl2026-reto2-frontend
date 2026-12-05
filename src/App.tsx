import { lazy, Suspense, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Cabecera, Titular } from "@/components/layout/Cabecera";
import { Pestanas } from "@/components/layout/Pestanas";
import { useCampana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { useEstado } from "@/stores/estado";
import { Asistente } from "./asistente/Asistente";
import { Guia } from "./guia/Guia";
import { marcarVista, pasosDe, yaVista } from "./guia/pasos";
import { Banco } from "./vistas/banco/Banco";
import { Decision } from "./vistas/decision/Decision";
import { Evidencia } from "./vistas/evidencia/Evidencia";
import { Llamadas } from "./vistas/llamadas/Llamadas";
import { Resumen } from "./vistas/resumen/Resumen";

const cargar3D = () => import("./vistas/relieve/Relieve3D");
// three.js pesa: la primera pantalla no lo espera; se precarga al acercarse a la pestaña
const Relieve3D = lazy(cargar3D);

const VISTAS = {
  resumen: "Resumen",
  decision: "Decidir",
  llamadas: "Centro de llamadas",
  relieve: "Explorar en 3D",
  evidencia: "Cómo lo sabemos",
  banco: "Llevarlo al banco",
} as const;
export type Vista = keyof typeof VISTAS;

/** Título corto de cada pantalla; el titular largo con la idea central solo va en Resumen. */
const TITULOS: Record<Vista, string> = {
  resumen: "Llama primero a quien ya avanzó sus cuotas y tiene su deuda en otros bancos",
  decision: "A quién llamar y en qué orden",
  llamadas: "Cuántos agentes necesitas",
  relieve: "La cartera en 3D, de mayo a octubre",
  evidencia: "Cómo sabemos que funciona",
  banco: "Cómo lo usaría el banco mañana",
};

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
  const con3D = useEstado((e) => e.con3D);
  const { marcar3D, abrirGuia, cerrarGuia } = useEstado.getState();
  // Primera visita: la guía se abre una vez y queda marcada al abrirse (aunque se cierre la pestaña)
  const guia = useEstado((e) => e.guiaAbierta);
  useLayoutEffect(() => { if (!yaVista()) { marcarVista(); abrirGuia(); } }, [abrirGuia]);
  const pestanas = area.vistas.map((v) => [v, VISTAS[v]] as const);
  const k = area.vistas.indexOf(vista);
  const ir = (v: Vista) => transicion(() => { setVista(v); if (v === "relieve") marcar3D(); });
  const elegirArea = (a: (typeof AREAS)[number]) => transicion(() => {
    setArea(a); setVista(a.vistas[0]); if (a.vistas[0] === "relieve") marcar3D();
  });

  return (
    <div className="app">
      <Cabecera d={d} ayuda={abrirGuia} />
      <nav className="areas" aria-label="Áreas del banco" data-guia="areas">
        {AREAS.map((a) => (
          <button key={a.nombre} type="button" aria-pressed={a === area} onClick={() => elegirArea(a)}>{a.nombre}</button>
        ))}
      </nav>
      <div className="cuerpo">
      <Pestanas vistas={pestanas} activa={vista} ir={ir} precargar={cargar3D} />
      <main>
      <Titular kicker={`${area.nombre} · 0${k + 1} ${VISTAS[vista]}`} titulo={TITULOS[vista]} portada={vista === "resumen"} />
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
      {guia && <Guia pasos={pasosDe(vista)} cerrar={cerrarGuia} />}
    </div>
  );
}
