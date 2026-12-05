import type { CSSProperties } from "react";
import type { Foco } from "@/components/campana/foco";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { color, pct, relativo } from "@/lib/formato";

type Props = { d: Datos; c: Campana; foco: Foco; i: number; lo: number; hi: number };

/** Una celda de la figura: tono neutro = tasa, círculo con el acento = paso de llamada. */
export function Celda({ d, c, foco, i, lo, hi }: Props) {
  const v = c.t[i], s = c.porPerfil.get(i)!, llamada = s.parte > 0;
  const estilo = {
    background: color(v, lo, hi),
    "--s": relativo(v, lo, hi).toFixed(3), // posición en la escala: decide el color del texto (decision.css)
    "--paso": s.paso, "--i": i, // --i escalona el revelado inicial (20 celdas en menos de 300 ms)
  } as CSSProperties;
  return (
    <button
      type="button" className={`celda${llamada ? " llamada" : ""}${foco.perfil === i ? " foco" : ""}`} style={estilo}
      aria-label={`${d.perfiles[i]}: tasa ${pct(v, 1)}, ${llamada ? `llamar en el paso ${s.paso}` : "no se llama"}. Ver por qué en la lista`}
      onPointerEnter={() => foco.set(i)} onPointerLeave={() => foco.set(null)}
      onFocus={() => foco.set(i)} onBlur={() => foco.set(null)} onClick={() => foco.ir(i)}
    >
      <span className="id">{d.perfiles[i]}</span>
      <span className="tasa">{(100 * v).toFixed(1)}<small>%</small></span>
      {llamada && <span className="orden" key={`${s.paso}`}>{s.paso}</span>}
    </button>
  );
}
