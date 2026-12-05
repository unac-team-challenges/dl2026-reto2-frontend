import { $api, type EstadoServicio, estadoServicio } from "@/lib/api";

/** Sondea `GET /api/v1/salud` cada 30 s. Sin reintentos: si está apagado, el aviso sale al instante. */
export function useServicio(): EstadoServicio {
  const q = $api.useQuery("get", "/api/v1/salud", {}, { retry: false, refetchInterval: 30_000, refetchOnWindowFocus: true });
  return estadoServicio(q);
}
