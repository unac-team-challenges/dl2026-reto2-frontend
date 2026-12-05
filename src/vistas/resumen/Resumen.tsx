import { lazy, Suspense } from "react";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";
import { fmt, pct } from "../../formato";
import { useTween } from "../../movimiento";
import { Control } from "../decision/Control";
import { Curva } from "./Curva";

// three.js pesa: las cifras se pintan primero y la figura 3D entra detrás
const FiguraRelieve = lazy(() => import("../relieve/FiguraRelieve"));

/** Resumen: las tres cifras, la curva frente al azar, qué hacer el lunes y el relieve. El titular va en la cabecera. */
export function Resumen({ d, c, activo }: { d: Datos; c: Campana; activo: boolean }) {
  const azar = c.capacidad * c.demanda; // al azar, cada llamada acierta con la tasa media
  const creditos = useTween(c.creditos, 1100, 0), extra = useTween(c.creditos - azar, 1100, 0);
  const llamados = c.pasos.filter((s) => s.parte > 0);
  const clientes = (s: (typeof llamados)[number]) => s.parte * d.clientes[s.perfil];
  // Columnas 0–25 % y 25–50 %: menos de la mitad de su deuda está en este banco
  const afuera = llamados.filter((s) => s.perfil % d.matriz.columnas.length < 2).reduce((a, s) => a + clientes(s), 0)
    / llamados.reduce((a, s) => a + clientes(s), 0);
  const lb = d.evidencia.linea_base;

  return (
    <div className="resumen">
      <div className="cifras" aria-live="polite">
        <div className="dato principal">
          <p className="cifra">{fmt(creditos)}</p>
          <p>clientes de tu lista tomarían un crédito</p>
        </div>
        <div className="dato">
          <p className="cifra">+{fmt(extra)}</p>
          <p>más que llamando al azar, con las mismas llamadas</p>
        </div>
        <div className="dato">
          <p className="cifra">{(lb.historica / lb.modelo).toFixed(1)}×</p>
          <p>menos error que repetir la tasa de meses pasados</p>
        </div>
      </div>

      <section className="ganancia" aria-labelledby="t-ganancia" data-guia="duelo">
        <p className="etiqueta">Fig. 1</p>
        <h2 id="t-ganancia">Mismas llamadas, más créditos</h2>
        <div data-guia="capacidad">
          <Control id="capacidad-resumen" etiqueta="Clientes que puede llamar tu equipo" valor={c.capacidad}
            mostrar={`${fmt(c.capacidad * c.total)} (${pct(c.capacidad)})`}
            min={0.05} max={1} paso={0.05} cambiar={c.setCapacidad} />
        </div>
        <Curva d={d} c={c} />
        <p className="pie-figura">
          El área sombreada es lo que aporta el modelo. Probado en mayo, junio y agosto sin ver cada mes, se equivoca{" "}
          {(100 * lb.modelo).toFixed(1)} puntos por perfil; repetir la tasa histórica, {(100 * lb.historica).toFixed(1)}.
        </p>
      </section>

      <section className="lunes" aria-labelledby="t-lunes" data-guia="lunes">
        <p className="etiqueta">Plan</p>
        <h2 id="t-lunes">Qué hacer el lunes</h2>
        <ol>
          <li>
            <h3>Llama a estos {llamados.length} perfiles, en este orden</h3>
            <p className="fichas">
              {llamados.map((s) => (
                <span key={s.perfil} className="ficha" style={{ ["--i" as string]: s.paso }}>
                  {d.perfiles[s.perfil]}{s.parte < 1 && <small> {pct(s.parte)}</small>}
                </span>
              ))}
            </p>
          </li>
          <li>
            <h3>Ofréceles traer su deuda</h3>
            <p>El {pct(afuera)} de ellos tiene más de la mitad de su deuda en otros bancos: la oferta es comprar esa
              deuda, no prestarles más encima.</p>
          </li>
          <li>
            <h3>Pruébalo con la mitad antes de escalar</h3>
            <p>Llama a la mitad de la lista y deja la otra sin llamar. Si en un mes los llamados toman más créditos
              aquí, la campaña se amplía; si no, se corrige.</p>
          </li>
        </ol>
      </section>
      <section className="fig-relieve" aria-labelledby="t-fig-relieve">
        <p className="etiqueta">Fig. 2</p>
        <h2 id="t-fig-relieve">Lo que asoma sobre el plano es a quién llamar</h2>
        <Suspense fallback={<p className="cargando">Cargando la figura 3D…</p>}>
          <FiguraRelieve d={d} c={c} activo={activo} />
        </Suspense>
        <p className="pie-figura">
          Altura y tono = probabilidad de cada perfil en octubre. El plano de color es el corte del plan: sube o baja con
          los clientes que puede llamar tu equipo. Arrastra para girar.
        </p>
      </section>
    </div>
  );
}
