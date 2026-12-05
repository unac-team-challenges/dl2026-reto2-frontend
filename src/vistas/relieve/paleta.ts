import { useEffect, useState } from "react";

/** Colores del tema para three.js, que no entiende variables CSS. Se leen de los tokens de base.css. */
export type Paleta = {
  baja: number[]; alta: number[]; suelo: string; eje: string; llamar: string;
};

// Respaldo si un token no es un hexadecimal legible: coincide con docs/mvp/16-direccion-visual.md.
const CLARO: Paleta = { baja: [0xef, 0xe8, 0xd8], alta: [0x34, 0x31, 0x2a], suelo: "#D8CFBD", eje: "#5C574D", llamar: "#B93A16" };
const OSCURO: Paleta = { baja: [0x22, 0x1f, 0x18], alta: [0xd9, 0xcf, 0xb8], suelo: "#38342B", eje: "#B0A998", llamar: "#FF7A4D" };

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const esHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

export function leerPaleta(): Paleta {
  const raiz = document.documentElement;
  const oscuro = raiz.dataset.tema
    ? raiz.dataset.tema === "oscuro"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  const base = oscuro ? OSCURO : CLARO;
  const css = getComputedStyle(raiz);
  const token = (n: string, por: string) => {
    const v = css.getPropertyValue(n).trim();
    return esHex(v) ? v : por;
  };
  const baja = token("--escala-baja", ""), alta = token("--escala-alta", "");
  return {
    baja: baja ? rgb(baja) : base.baja,
    alta: alta ? rgb(alta) : base.alta,
    suelo: token("--linea", base.suelo),
    eje: token("--suave", base.eje),
    llamar: token("--llamar", base.llamar),
  };
}

/** Escala neutra de papel a tinta: t entre lo y hi → color CSS. */
export function tonoNeutro(p: Paleta, t: number, lo: number, hi: number) {
  const s = Math.max(0, Math.min(1, (t - lo) / (hi - lo || 1)));
  return `rgb(${p.baja.map((v, k) => Math.round(v + (p.alta[k] - v) * s)).join(",")})`;
}

/** La paleta vigente; se relee al cambiar el tema (botón o sistema). */
export function usePaleta() {
  const [p, setP] = useState(leerPaleta);
  useEffect(() => {
    const sistema = matchMedia("(prefers-color-scheme: dark)");
    const leer = () => setP(leerPaleta());
    const obs = new MutationObserver(leer);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
    sistema.addEventListener("change", leer);
    return () => { obs.disconnect(); sistema.removeEventListener("change", leer); };
  }, []);
  return p;
}
