import { useEffect, useState } from "react";

type Tema = "claro" | "oscuro";
const sistema = matchMedia("(prefers-color-scheme: dark)");
const actual = (): Tema =>
  (document.documentElement.dataset.tema as Tema | undefined) ?? (sistema.matches ? "oscuro" : "claro");

/** Claro u oscuro: sigue al sistema hasta que la persona elige; la elección se recuerda (public/tema.js). */
export function BotonTema() {
  const [tema, setTema] = useState<Tema>(actual);
  useEffect(() => {
    const seguir = () => setTema(actual());
    sistema.addEventListener("change", seguir);
    return () => sistema.removeEventListener("change", seguir);
  }, []);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tema === "oscuro" ? "#16140F" : "#F5F0E6");
  }, [tema]);
  const cambiar = () => {
    const t: Tema = tema === "oscuro" ? "claro" : "oscuro";
    document.documentElement.dataset.tema = t;
    try { localStorage.setItem("tema", t); } catch { /* modo privado: vale solo esta visita */ }
    setTema(t);
  };
  const siguiente = tema === "oscuro" ? "claro" : "oscuro";
  return (
    <button type="button" className="tema" onClick={cambiar} aria-label={`Cambiar a modo ${siguiente}`}
      title={`Cambiar a modo ${siguiente}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" data-icono={tema}>
        {tema === "oscuro"
          ? <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
          : <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />}
      </svg>
    </button>
  );
}
