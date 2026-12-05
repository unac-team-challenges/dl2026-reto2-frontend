import { useEffect, useState } from "react";
import type { Campana } from "@/hooks/campana";
import { useChat } from "@/hooks/chat";
import { type Contestacion, vaAlServicio } from "@/lib/chat";
import type { Datos } from "@/lib/datos";
import { PREGUNTAS } from "./respuestas";
import "./asistente.css";

const SIN_SERVICIO = "El servicio local no responde. Elige una de las preguntas de arriba: esas se responden sin él.";
const ORIGEN: Record<Contestacion["fuente"], string> = {
  llm: "Redactado por la IA local; las cifras se comprobaron.",
  plantilla: "Respuesta del servicio local.",
  local: "Calculado en esta página.",
};

/** Botón fijo con preguntas sobre la pantalla actual y un campo libre. Pregunta al servicio local; sin él, responde la app. */
export function Asistente({ d, c, vista }: { d: Datos; c: Campana; vista: string }) {
  const [abierto, setAbierto] = useState(false);
  // La pregunta elegida vale solo en su pantalla: al cambiar de pestaña, el panel vuelve a la lista
  const [marcada, setMarcada] = useState<{ vista: string; k: number } | null>(null);
  const elegida = marcada?.vista === vista ? marcada.k : null;
  const preguntas = PREGUNTAS[vista] ?? [];
  const chat = useChat();
  const [texto, setTexto] = useState("");
  const [dicha, setDicha] = useState<{ vista: string; r: Contestacion } | null>(null);
  const respuesta = dicha?.vista === vista ? dicha.r : null;
  // El escenario del servicio es la clave de datos.json; si los ajustes no coinciden con ninguno, va sin escenario
  const escenario = Object.entries(d.escenarios)
    .find(([, e]) => e.forma === c.forma && e.nivel === c.nivel && e.gamma === c.gamma)?.[0];
  const preguntar = (mensaje: string, local: () => string, fija: boolean) => {
    if (!vaAlServicio(fija, escenario)) return setDicha({ vista, r: { texto: local(), fuente: "local" } });
    chat.mutate({ mensaje, controles: { capacidad: c.capacidad, escenario }, local },
      { onSuccess: (r) => setDicha({ vista, r }) });
  };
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
              <button key={p.texto} type="button" aria-pressed={elegida === k} onClick={() => { setMarcada({ vista, k }); preguntar(p.texto, () => p.responder(d, c), true); }}>
                {p.texto}
              </button>
            ))}
          </div>
          <form className="asistente-libre" onSubmit={(e) => {
            e.preventDefault();
            const m = texto.trim();
            if (!m) return;
            setMarcada(null);
            preguntar(m, () => SIN_SERVICIO, false);
            setTexto("");
          }}>
            <input aria-label="Escribe tu pregunta" placeholder="O escribe tu pregunta" maxLength={500}
              value={texto} onChange={(e) => setTexto(e.target.value)} />
            <button type="submit" disabled={chat.isPending}>Preguntar</button>
          </form>
          <p className="asistente-respuesta" aria-live="polite" aria-busy={chat.isPending}>
            {chat.isPending ? "Pensando…" :
              // Respuesta local de un botón: se recalcula en vivo si cambias la capacidad
              elegida !== null && (!respuesta || respuesta.fuente === "local") ? preguntas[elegida].responder(d, c) :
                respuesta ? respuesta.texto : "Elige una pregunta o escribe la tuya. Las cifras salen de esta pantalla."}
          </p>
          {respuesta && !chat.isPending && <p className="asistente-origen">{ORIGEN[respuesta.fuente]}</p>}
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
