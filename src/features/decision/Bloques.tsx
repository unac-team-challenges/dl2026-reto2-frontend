import type { CSSProperties, KeyboardEvent } from "react";
import type { Foco } from "@/components/campana/foco";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { fmt, pct, relativo } from "@/lib/formato";
import { squarify } from "@/lib/treemap";
import "./mapa.css";

export const ANCHO_MAPA = 960;
/** Alto del área de bloques dentro del viewBox (sin leyenda). */
export const ALTO_MAPA = 460;
/** Alto de la franja de leyenda y pie, debajo de los bloques. */
export const ALTO_LEYENDA = 66;
export const ALTO_TOTAL = ALTO_MAPA + ALTO_LEYENDA;

const HUECO = 1.5; // media separación entre bloques

/** Mapa de bloques (treemap) de la cartera: área = clientes, color = tasa, círculo = turno de llamada. Un solo <svg>, exportable. */
export function Bloques({ d, c, foco }: { d: Datos; c: Campana; foco: Foco }) {
  const lo = Math.min(...c.t), hi = Math.max(...c.t);
  const rects = squarify(d.clientes, ANCHO_MAPA, ALTO_MAPA);
  const nPlan = d.perfiles.filter((_, i) => (c.porPerfil.get(i)?.parte ?? 0) > 0).length;
  const etiqueta =
    `Mapa de bloques de la cartera: ${d.perfiles.length} perfiles, el área de cada bloque es su número de clientes ` +
    `y el color su probabilidad de tomar un crédito, de ${pct(lo, 1)} a ${pct(hi, 1)}. ` +
    `${nPlan} perfiles entran al plan de llamadas, numerados por turno.`;

  /** Como `color`, pero con un piso: en oscuro el extremo bajo casi no se distingue del papel y el bloque se pierde. */
  const relleno = (v: number, a: number, b: number) =>
    `color-mix(in oklab, var(--escala-alta) ${(100 * (0.16 + 0.84 * relativo(v, a, b))).toFixed(1)}%, var(--escala-baja))`;

  const alActivar = (i: number) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); foco.ir(i); }
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: un <svg> no puede ser <fieldset>; el grupo agrupa los bloques navegables
    <svg
      id="mapa-bloques" className="mapa-bloques" viewBox={`0 0 ${ANCHO_MAPA} ${ALTO_TOTAL}`} width="100%"
      role="group" aria-label={etiqueta} xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="mapa-bloques-escala" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" className="parada-baja" />
          <stop offset="1" className="parada-alta" />
        </linearGradient>
      </defs>
      <rect className="mb-fondo" x="0" y="0" width={ANCHO_MAPA} height={ALTO_TOTAL} />

      {rects.map((r, i) => {
        if (r.w <= 0 || r.h <= 0) return null;
        const v = c.t[i], s = c.porPerfil.get(i), llamada = (s?.parte ?? 0) > 0;
        const x = r.x + HUECO, y = r.y + HUECO, w = r.w - 2 * HUECO, h = r.h - 2 * HUECO;
        const enFoco = foco.perfil === i;
        const tenue = foco.perfil !== null && !enFoco;
        const radio = Math.max(5, Math.min(12, Math.min(w, h) / 2.6));
        const mostrarInsignia = llamada && w >= 22 && h >= 22;
        const grande = w >= 150 && h >= 110;
        const verId = w >= 34 + (mostrarInsignia ? 2 * radio : 0) && h >= 26;
        const verTasa = verId && h >= (grande ? 64 : 48) && w >= 52;
        const verClientes = verTasa && h >= (grande ? 92 : 70) && w >= 76;
        const tId = grande ? 20 : 15, tTasa = grande ? 26 : 13, tCli = grande ? 14 : 11;
        const estilo = { "--s": relativo(v, lo, hi).toFixed(3) } as CSSProperties;
        const clase = `mb-bloque${llamada ? " llamada" : " fuera"}${enFoco ? " foco" : ""}${tenue ? " tenue" : ""}`;
        const nombre = d.perfiles[i];
        const resumen = `${nombre}: tasa ${pct(v, 1)}, ${fmt(d.clientes[i])} clientes, ${llamada ? `llamar en el turno ${s?.paso}` : "no se llama"}`;
        return (
          // biome-ignore lint/a11y/useSemanticElements: dentro de un <svg> no existe <button>; role + tabIndex + teclado lo reemplazan
          <g
            key={nombre} className={clase} style={estilo} tabIndex={0} role="button"
            aria-label={`${resumen}. Ver por qué en la lista`}
            onPointerEnter={() => foco.set(i)} onPointerLeave={() => foco.set(null)}
            onFocus={() => foco.set(i)} onBlur={() => foco.set(null)}
            onClick={() => foco.ir(i)} onKeyDown={alActivar(i)}
          >
            <title>{resumen}</title>
            <rect className="mb-rect" x={x} y={y} width={w} height={h} rx={2} style={{ fill: relleno(v, lo, hi) }} />
            {verId && (
              <text className="mb-id" x={x + 8} y={y + 8 + tId * 0.8} fontSize={tId}>{nombre}</text>
            )}
            {verTasa && (
              <text className="mb-tasa" x={x + 8} y={y + 8 + tId + 6 + tTasa * 0.8} fontSize={tTasa}>
                {(100 * v).toFixed(1)}<tspan fontSize={tTasa * 0.7}>%</tspan>
              </text>
            )}
            {verClientes && (
              <text
                className="mb-clientes" x={x + 8} y={y + 8 + tId + 6 + tTasa + 6 + tCli * 0.8} fontSize={tCli}
              >
                {fmt(d.clientes[i])} clientes
              </text>
            )}
            {llamada && (
              <rect className="mb-borde" x={x + 1} y={y + 1} width={w - 2} height={h - 2} rx={2} />
            )}
            {mostrarInsignia && (
              <g className="mb-insignia" transform={`translate(${x + w - radio - 5}, ${y + radio + 5})`}>
                <circle r={radio} />
                <text fontSize={radio * 1.15} y={radio * 0.4}>{s?.paso}</text>
              </g>
            )}
          </g>
        );
      })}

      <g className="mb-leyenda" transform={`translate(0, ${ALTO_MAPA + 14})`}>
        <text className="mb-val" x="0" y="11" textAnchor="start">{pct(lo, 1)}</text>
        <rect className="mb-barra" x="52" y="0" width="200" height="14" rx="2" fill="url(#mapa-bloques-escala)" />
        <text className="mb-val" x="260" y="11" textAnchor="start">{pct(hi, 1)}</text>
        <text className="mb-pie" x="0" y="42">Área = clientes · color = probabilidad · número = turno de llamada</text>
      </g>
    </svg>
  );
}
