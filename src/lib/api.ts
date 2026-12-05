import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
// Generado desde backend/servicio/openapi.json con `pnpm api:tipos`: no se edita a mano
import type { paths } from "./api-tipos";

/** Solo loopback: el servicio es local. Se abre la web con `127.0.0.1`, no con `localhost` (CORS del backend). */
export const URL_SERVICIO = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const cliente = createFetchClient<paths>({ baseUrl: URL_SERVICIO });
export const $api = createClient(cliente);

export type EstadoServicio = "comprobando" | "activo" | "apagado";

/** El servicio es opcional: sin él la web sigue con `datos.json`. «Apagado» incluye cualquier fallo de red. */
export function estadoServicio(q: { isPending: boolean; isError: boolean; data?: { servicio: string } }): EstadoServicio {
  if (q.isError) return "apagado";
  if (q.isPending) return "comprobando";
  return q.data?.servicio === "ok" ? "activo" : "apagado";
}
