import { useEffect, useState } from "react";

const PAUSA_MS = 1100;

/** Mes elegido (índice) y recorrido automático del primero al último. */
export function useAnimacion(n: number) {
  const [idx, setIdx] = useState(n - 1);
  const [jugando, setJugando] = useState(false);
  // Se lee una vez: basta para la demo y evita suscribirse al cambio de preferencia.
  const [reducir] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (!jugando) return;
    if (idx >= n - 1) { setJugando(false); return; }
    const t = setTimeout(() => setIdx(idx + 1), PAUSA_MS);
    return () => clearTimeout(t);
  }, [jugando, idx, n]);

  const jugar = () => { setIdx(0); setJugando(true); };
  const elegir = (i: number) => { setJugando(false); setIdx(i); };
  return { idx, elegir, jugando, jugar, reducir };
}
