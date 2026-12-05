import { useState } from "react";
import type { Campana } from "@/hooks/campana";
import { useChat } from "@/hooks/chat";
import "./chat.css";

const SUGERENCIAS = ["¿A quién llamo primero?", "¿Por qué P16 está primero?", "¿Plan al 50 %?"];
const SIN_SERVICIO = "El servicio local no responde. Prueba con el botón Preguntas: esas se responden sin él.";

type Turno = { id: number; rol: "usuario" | "asistente"; texto: string };
let siguiente = 0;

/** Barra lateral derecha con el chat del servicio local; la flecha del borde la abre y la cierra. */
export function Chat({ c }: { c: Campana }) {
  const [abierto, setAbierto] = useState(false);
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState("");
  const chat = useChat();
  const enviar = (mensaje: string) => {
    const m = mensaje.trim();
    if (!m || chat.isPending) return;
    setTurnos((t) => [...t, { id: siguiente++, rol: "usuario", texto: m }]);
    setTexto("");
    chat.mutate({ mensaje: m, controles: { capacidad: c.capacidad }, local: () => SIN_SERVICIO },
      { onSuccess: (r) => setTurnos((t) => [...t, { id: siguiente++, rol: "asistente", texto: r.texto }]) });
  };

  return (
    <aside className={`chat${abierto ? " abierto" : ""}`} aria-label="Chat">
      <button type="button" className="chat-flecha" aria-expanded={abierto}
        aria-label={abierto ? "Cerrar chat" : "Abrir chat"} onClick={() => setAbierto(!abierto)}>
        {abierto ? "›" : "‹"}
      </button>
      {abierto && (
        <div className="chat-panel">
          <h2>Chat del plan</h2>
          <div className="chat-sugerencias">
            {SUGERENCIAS.map((s) => <button key={s} type="button" onClick={() => enviar(s)}>{s}</button>)}
          </div>
          <div className="chat-mensajes" aria-live="polite">
            {turnos.map((t) => <p key={t.id} className={`chat-${t.rol}`}>{t.texto}</p>)}
            {chat.isPending && <p className="chat-asistente">Pensando…</p>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
            <input aria-label="Escribe tu pregunta" placeholder="Pregunta sobre el plan…" maxLength={500}
              value={texto} onChange={(e) => setTexto(e.target.value)} />
            <button type="submit" disabled={chat.isPending}>Enviar</button>
          </form>
        </div>
      )}
    </aside>
  );
}
