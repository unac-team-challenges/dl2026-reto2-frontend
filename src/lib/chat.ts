import { cliente } from "./api";
import type { components } from "./api-tipos";

type Peticion = components["schemas"]["PeticionChat"];
type Respuesta = components["schemas"]["RespuestaChat"];
export type Controles = NonNullable<Peticion["controles"]>;

/** Cómo se habla con el servicio; se inyecta para poder probar sin red. */
export type Enviar = (cuerpo: Peticion) => Promise<{ data?: Pick<Respuesta, "respuesta" | "fuente" | "intencion">; error?: unknown }>;

/** `llm` y `plantilla` vienen del servicio; `local` es la respuesta de la app cuando el servicio no contesta. */
export type Contestacion = { texto: string; fuente: Respuesta["fuente"] | "local" };

/** Pregunta al servicio; si falla la red, responde con error o no trae texto, usa la respuesta local. */
export async function preguntar(enviar: Enviar, mensaje: string, controles: Controles, local: () => string): Promise<Contestacion> {
  try {
    const { data } = await enviar({ mensaje, controles });
    if (data?.respuesta) return { texto: data.respuesta, fuente: data.fuente };
  } catch {
    // servicio apagado, timeout o red: se sigue con la respuesta local
  }
  return { texto: local(), fuente: "local" };
}

/** Envío real: `POST /api/v1/chat` con 8 s de espera máxima (Ollama puede tardar; luego responde la app). */
export const enviarServicio: Enviar = (cuerpo) =>
  cliente.POST("/api/v1/chat", { body: cuerpo, signal: AbortSignal.timeout(8000) });
