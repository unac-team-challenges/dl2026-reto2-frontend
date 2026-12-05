import { useNavigate, useParams } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { MenuExportar } from "@/components/exportar/MenuExportar";
import { Cabecera, Titular } from "@/components/layout/Cabecera";
import { Lateral } from "@/components/layout/Lateral";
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

/** Pantallas angostas: la barra lateral pasa a cajón. Mismo corte que lateral.css (max-width: 959px). */
const angosto = matchMedia("(max-width: 959px)");
const useCompacto = () => useSyncExternalStore(
  (aviso) => { angosto.addEventListener("change", aviso); return () => angosto.removeEventListener("change", aviso); },
  () => angosto.matches,
);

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
  const compacto = useCompacto();
  const [menu, setMenu] = useState(false);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const cerrarMenu = useCallback(() => { setMenu(false); botonMenu.current?.focus(); }, []);
  // Al pasar a escritorio el cajón deja de existir; con el cajón abierto, la página de atrás no se desplaza
  useEffect(() => { if (!compacto) setMenu(false); }, [compacto]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-abierto", menu);
    return () => document.documentElement.classList.remove("menu-abierto");
  }, [menu]);
  // viewTransition: el router usa View Transitions (entrada y salida); sin soporte, cambia directo
  const ir = (v: Vista) => {
    navegar({ to: "/$area/$vista", params: { area: area.slug, vista: v }, viewTransition: true });
    if (compacto) setMenu(false);
  };
  const elegirArea = (k: number) => {
    const a = AREAS[k];
    navegar({ to: "/$area/$vista", params: { area: a.slug, vista: a.vistas[0] }, viewTransition: true });
    // Un área con una sola pantalla no tiene nada más que mostrar en el cajón
    if (compacto && a.vistas.length === 1) setMenu(false);
  };

  return (
    <div className="app">
      <Lateral areas={AREAS} activa={AREAS.indexOf(area)} elegir={elegirArea} compacto={compacto} abierto={menu}
        cerrar={cerrarMenu}>
        <Pestanas vistas={pestanas} activa={vista} ir={ir} precargar={cargar3D} />
      </Lateral>
      <div className="contenido">
        <Cabecera d={d} ayuda={abrirGuia} acciones={<MenuExportar d={d} c={c} />} area={area.nombre} titulo={vista === "resumen" ? VISTAS.resumen : TITULOS[vista]}
          portada={vista === "resumen"}
          menu={{ abierto: menu, alternar: () => setMenu((m) => !m), boton: botonMenu, guia: compacto }} />
        <main className="principal">
          {vista === "resumen" && <Titular titulo={TITULOS.resumen} />}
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
