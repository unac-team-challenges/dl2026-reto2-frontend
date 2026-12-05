import { useEffect, useState } from "react";

/** Colores del tema para three.js, que no entiende variables CSS. Se leen de los tokens de tokens.css (`--suelo` es la plataforma). */
export type Paleta = {
  baja: number[]; alta: number[]; suelo: string; eje: string; llamar: string;
};

// Respaldo si un token no es un hexadecimal legible: coincide con docs/mvp/16-direccion-visual.md.
const CLARO: Paleta = { baja: [0xc3, 0xeb, 0xd6], alta: [0x05, 0x62, 0x4a], suelo: "#D5C9B0", eje: "#585A50", llamar: "#B93A16" };
const OSCURO: Paleta = { baja: [0x1a, 0x26, 0x21], alta: [0x34, 0xd3, 0x99], suelo: "#29342F", eje: "#9DAAA3", llamar: "#FF7A4D" };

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
    suelo: token("--suelo", token("--linea", base.suelo)),
    eje: token("--suave", base.eje),
    llamar: token("--llamar", base.llamar),
  };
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
