import { useState } from "react";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import Escena from "./Escena";
import { ClaveColores, TitulosEjes } from "./Leyenda";
import { usePaleta } from "./paleta";
import { corteDelPlan } from "./terreno";
import { useEnVista } from "./useEnVista";

/** El relieve de octubre como figura del Resumen: la misma escena que «Explorar en 3D», sin selector de mes. */
export default function FiguraRelieve({ d, c, activo }: { d: Datos; c: Campana; activo: boolean }) {
  const paleta = usePaleta();
  const [lento, setLento] = useState(false);
  // Fuera de pantalla no dibuja (cero GPU) y la entrada de las torres espera a que la figura se vea
  const [marco, enVista] = useEnVista<HTMLDivElement>();
  const [reducir] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  // Misma escala que «Explorar en 3D»: la tasa más baja y la más alta de todos los meses
  const todas = [...Object.values(d.historia).flat(), ...c.t];
  const pasos = c.t.map((_, i) => {
    const s = c.porPerfil.get(i);
    return s && s.parte > 0 ? s.paso : undefined;
  });
  if (lento) return <p className="relieve-aviso" role="status">La figura 3D se apagó para no trabar el equipo.</p>;
  return (
    <div className="relieve-marco" ref={marco}>
      <div className="relieve-lienzo" aria-hidden="true">
        <Escena t={c.t} lo={Math.min(...todas)} max={Math.max(...todas)} pasos={pasos}
          corte={corteDelPlan(c.t, pasos.map((p) => p !== undefined))} reducir={reducir} activo={activo && enVista}
          paleta={paleta} nombres={d.perfiles} clientes={d.clientes} filas={d.matriz.filas} columnas={d.matriz.columnas} onLento={() => setLento(true)} />
        <TitulosEjes />
      </div>
      <ClaveColores hayPlan />
    </div>
  );
}
