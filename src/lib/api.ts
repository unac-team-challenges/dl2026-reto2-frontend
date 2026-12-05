import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";

/**
 * Tipos de la API escritos a mano solo para `/salud`. Se reemplazan por los generados desde
 * `backend/servicio/openapi.json` (`openapi-typescript`) cuando el backend esté completo.
 */
export interface paths {
  "/api/v1/salud": {
    get: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody?: never;
      responses: {
        200: { headers: { [name: string]: unknown }; content: { "application/json": { servicio: string; datos: boolean; ollama: boolean } } };
      };
    };
  };
}

/** Solo loopback: el servicio es local. Se abre la web con `127.0.0.1`, no con `localhost` (CORS del backend). */
export const URL_SERVICIO = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export const cliente = createFetchClient<paths>({ baseUrl: URL_SERVICIO });
export const $api = createClient(cliente);

export type EstadoServicio = "comprobando" | "activo" | "apagado";

/** El servicio es opcional: sin él la web sigue con `datos.json`. «Apagado» incluye cualquier fallo de red. */
export function estadoServicio(q: { isPending: boolean; isError: boolean; data?: { servicio: string } }): EstadoServicio {
  if (q.isError) return "apagado";
  if (q.isPending) return "comprobando";
  return q.data?.servicio === "ok" ? "activo" : "apagado";
}
