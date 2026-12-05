import { useNavigate, useParams } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Cabecera, Titular } from "@/components/layout/Cabecera";
import { Pestanas } from "@/components/layout/Pestanas";
import { AREAS, VISTAS, type Vista } from "@/config/navegacion";
import { Asistente } from "@/features/asistente/Asistente";
import { Banco } from "@/features/banco/Banco";
import { Chat } from "@/features/chat/Chat";
import { Decision } from "@/features/decision/Decision";
import { Evidencia } from "@/features/evidencia/Evidencia";
import { Guia } from "@/features/guia/Guia";
import { marcarVista, pasosDe, yaVista } from "@/features/guia/pasos";
import { Llamadas } from "@/features/llamadas/Llamadas";
import { Resumen } from "@/features/resumen/Resumen";
import { useCampana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { useEstado } from "@/stores/estado";

const cargar3D = () => import("@/features/relieve/Relieve3D");
// three.js pesa: la primera pantalla no lo espera; se precarga al acercarse a la pestaña
const Relieve3D = lazy(cargar3D);
const FiguraRelieve = lazy(() => import("@/features/relieve/FiguraRelieve"));

/** Título corto de cada pantalla; el titular largo con la idea central solo va en Resumen. */
const TITULOS: Record<Vista, string> = {
  resumen: "Llama primero a quien ya avanzó sus cuotas y tiene su deuda en otros bancos",
  decision: "A quién llamar y en qué orden",
  llamadas: "Cuántos agentes necesitas",
  relieve: "La cartera en 3D, de mayo a octubre",
  evidencia: "Cómo sabemos que funciona",
  banco: "Cómo lo usaría el banco mañana",
};

export default function App({ d }: { d: Datos }) {
  const c = useCampana(d);
  // Área y vista salen de la ruta (`#/campanas/decision`); el router ya corrigió las que no existen
  const { area: slug, vista } = useParams({ strict: false }) as { area: string; vista: Vista };
  const area = AREAS.find((a) => a.slug === slug) ?? AREAS[0];
  const navegar = useNavigate();
  // El 3D queda montado tras la primera visita: desmontar el Canvas rompe las etiquetas Html de drei
  const visitado3D = useEstado((e) => e.con3D);
  const con3D = visitado3D || vista === "relieve";
  const { marcar3D, abrirGuia, cerrarGuia } = useEstado.getState();
  // Primera visita: la guía se abre una vez y queda marcada al abrirse (aunque se cierre la pestaña)
  const guia = useEstado((e) => e.guiaAbierta);
  useEffect(() => { if (vista === "relieve") marcar3D(); }, [vista, marcar3D]);
  useLayoutEffect(() => { if (!yaVista()) { marcarVista(); abrirGuia(); } }, [abrirGuia]);
  const pestanas = area.vistas.map((v) => [v, VISTAS[v]] as const);
  const k = area.vistas.indexOf(vista);
  // viewTransition: el router usa View Transitions (entrada y salida); sin soporte, cambia directo
  const ir = (v: Vista) => navegar({ to: "/$area/$vista", params: { area: area.slug, vista: v }, viewTransition: true });
  const elegirArea = (a: (typeof AREAS)[number]) =>
    navegar({ to: "/$area/$vista", params: { area: a.slug, vista: a.vistas[0] }, viewTransition: true });

  return (
    <div className="app">
      <Cabecera d={d} ayuda={abrirGuia} />
      <nav className="areas" aria-label="Áreas del banco" data-guia="areas">
        {AREAS.map((a) => (
          <button key={a.slug} type="button" aria-pressed={a.slug === area.slug} onClick={() => elegirArea(a)}>{a.nombre}</button>
        ))}
      </nav>
      <div className="cuerpo">
      <Pestanas vistas={pestanas} activa={vista} ir={ir} precargar={cargar3D} />
      <main>
      <Titular kicker={`${area.nombre} · 0${k + 1} ${VISTAS[vista]}`} titulo={TITULOS[vista]} portada={vista === "resumen"} />
      <div className="vista" id="vista-resumen" role="tabpanel" aria-labelledby="tab-resumen"
        hidden={vista !== "resumen"}>
        <Resumen d={d} c={c} figura={<FiguraRelieve d={d} c={c} activo={vista === "resumen"} />} />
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
      <Chat c={c} />
      {guia && <Guia key={vista} pasos={pasosDe(vista)} cerrar={cerrarGuia} />}
    </div>
  );
}
