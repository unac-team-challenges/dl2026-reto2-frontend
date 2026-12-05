import { z } from "zod";

/** Lee una preferencia guardada. Un valor inválido o un localStorage bloqueado (modo privado) se descarta sin avisar. */
function leer<T>(clave: string, esquema: z.ZodType<T>): T | undefined {
  try {
    const r = esquema.safeParse(localStorage.getItem(clave));
    return r.success ? r.data : undefined;
  } catch {
    return undefined;
  }
}

// El tema no pasa por aquí: lo aplica public/tema.js antes de pintar (no es módulo) y ya acepta solo «claro» y «oscuro».
export const leerGuiaVista = () => leer("guia-vista", z.literal("1")) !== undefined;
