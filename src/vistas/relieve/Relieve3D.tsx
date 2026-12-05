import { useState } from "react";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { pct } from "../../formato";
import Escena from "./Escena";
import { Leyenda } from "./Leyenda";
import { usePaleta } from "./paleta";
import { ESTIMADO, etiquetaMes, SelectorMes } from "./SelectorMes";
import { corteDelPlan } from "./terreno";
import { useAnimacion } from "./useAnimacion";

/** Relieve 3D de la matriz: altura y tono = tasa del mes elegido; el acento marca los perfiles que el plan llama. */
export default function Relieve3D({ d, c, activo }: { d: Datos; c: Campana; activo: boolean }) {
  const meses = [...Object.keys(d.historia).sort(), ESTIMADO];
  const a = useAnimacion(meses.length);
  const [lento, setLento] = useState(false);
  const paleta = usePaleta();

  const tasasDe = (m: string) => (m === ESTIMADO ? c.t : d.historia[m]);
  // Una sola escala para todos los meses: así la altura se compara entre meses.
  const todas = meses.flatMap(tasasDe);
  const lo = Math.min(...todas), max = Math.max(...todas);

  const mes = meses[a.idx], t = tasasDe(mes);
  const top = t.indexOf(Math.max(...t));
  const { filas, columnas } = d.matriz;
  const pasos = t.map((_, i) => {
    const s = c.porPerfil.get(i);
    return s && s.parte > 0 ? s.paso : undefined;
  });
  const llamados = pasos.filter((p) => p !== undefined).length;
  // El plano solo tiene sentido en octubre: el plan se armó con esas tasas
  const corte = mes === ESTIMADO ? corteDelPlan(t, pasos.map((p) => p !== undefined)) : undefined;

  return (
    <section className="relieve" aria-labelledby="t-relieve">
      <p className="rel-etiqueta" aria-hidden="true">02 · Explorar en 3D</p>
      <h2 id="t-relieve" className="sr">Relieve 3D de la matriz de perfiles</h2>
      <div className="rel-fig">
        <SelectorMes meses={meses} a={a} />
        <p className="sr" aria-live="polite">
          {`${etiquetaMes(mes)}: el perfil más alto es ${d.perfiles[top]} (avance de cuotas ${filas[Math.floor(top / 5)]}, `
            + `deuda en el banco ${columnas[top % 5]}) con ${pct(t[top], 1)}. `
            + `${llamados} perfiles quedan sobre el plano de color: son los que el plan llama en octubre.`}
        </p>
        {lento ? (
          <p className="relieve-aviso" role="status">
            La vista 3D bajó de 30 cuadros por segundo y se apagó para no trabar el equipo.
            La misma información está en la pestaña «Decidir».
          </p>
        ) : (
          <div className="relieve-lienzo" aria-hidden="true">
            <Escena t={t} lo={lo} max={max} pasos={pasos} corte={corte} reducir={a.reducir} activo={activo} paleta={paleta}
              filas={filas} columnas={columnas} onLento={() => setLento(true)} />
          </div>
        )}
      </div>
      <div className="rel-texto">
        <Leyenda lo={lo} max={max} />
        <p className="relieve-nota">
          Altura y tono = tasa del mes elegido (misma escala para todos los meses). En octubre, el plano de color es el
          corte del plan: lo que asoma por encima es a quién llamar, con su turno, y sube o baja con la capacidad.
          Arrastra para girar; acerca con la rueda o pellizcando.
        </p>
      </div>
    </section>
  );
}
