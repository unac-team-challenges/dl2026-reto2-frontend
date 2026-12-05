import { useMutation } from "@tanstack/react-query";
import { type Controles, enviarServicio, preguntar } from "@/lib/chat";

type Pedido = { mensaje: string; controles: Controles; local: () => string };

/** Pregunta al servicio local; nunca falla: sin servicio devuelve la respuesta local. */
export function useChat() {
  return useMutation({ mutationFn: ({ mensaje, controles, local }: Pedido) => preguntar(enviarServicio, mensaje, controles, local) });
}
