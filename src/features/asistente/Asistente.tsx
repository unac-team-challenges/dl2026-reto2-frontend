import { useEffect, useState } from "react";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { PREGUNTAS } from "./respuestas";
import "./asistente.css";

/** Botón fijo con preguntas sobre la pantalla actual. Las respuestas se recalculan si cambias la capacidad. */
export function Asistente({ d, c, vista }: { d: Datos; c: Campana; vista: string }) {
  const [abierto, setAbierto] = useState(false);
  // La pregunta elegida vale solo en su pantalla: al cambiar de pestaña, el panel vuelve a la lista
  const [marcada, setMarcada] = useState<{ vista: string; k: number } | null>(null);
  const elegida = marcada?.vista === vista ? marcada.k : null;
  const preguntas = PREGUNTAS[vista] ?? [];
  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [abierto]);

  return (
    <aside className="asistente" data-guia="asistente">
      {abierto && (
        <div className="asistente-panel" id="asistente-panel" role="dialog" aria-labelledby="asistente-t">
          <div className="asistente-cab">
            <h2 id="asistente-t">Pregúntale a esta pantalla</h2>
            <button type="button" className="cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar preguntas">×</button>
          </div>
          <div className="asistente-preguntas">
            {preguntas.map((p, k) => (
              <button key={p.texto} type="button" aria-pressed={elegida === k} onClick={() => setMarcada({ vista, k })}>
                {p.texto}
              </button>
            ))}
          </div>
          <p className="asistente-respuesta" aria-live="polite">
            {elegida === null ? "Elige una pregunta. Las respuestas salen de las cifras de esta pantalla." :
              preguntas[elegida].responder(d, c)}
          </p>
        </div>
      )}
      <button type="button" className="asistente-boton" aria-expanded={abierto} aria-controls="asistente-panel"
        onClick={() => setAbierto(!abierto)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4h14v9H8l-4 3v-3H3z" /></svg>
        {abierto ? "Cerrar" : "Preguntas"}
      </button>
    </aside>
  );
}
