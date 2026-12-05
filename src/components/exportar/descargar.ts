import { invoke, isTauri } from "@tauri-apps/api/core";

export type ResultadoDescarga = {
  nombre: string;
  /** Solo en la app de escritorio, cuando guarda el comando nativo. */
  ruta?: string;
  sha256?: string;
};

type Exportado = { ruta: string; sha256: string };

/**
 * Baja un archivo. En el navegador: Blob + `<a download>`.
 * En Tauri, con `nativo: true` y texto CSV, usa el comando `exportar_lista` (guarda en Descargas con un nombre propio
 * y devuelve ruta y SHA-256); cualquier otro caso cae en Blob + `<a download>`, que también funciona en el webview.
 */
export async function descargarArchivo(
  nombre: string,
  contenido: Blob | string,
  tipo: string,
  opciones: { nativo?: boolean } = {},
): Promise<ResultadoDescarga> {
  if (opciones.nativo && isTauri()) {
    const texto = typeof contenido === "string" ? contenido : await contenido.text();
    const ok = await invoke<Exportado>("exportar_lista", { texto }); // el comando ya devuelve el error en español
    return { nombre: ok.ruta.split(/[\\/]/).pop() || nombre, ruta: ok.ruta, sha256: ok.sha256 };
  }
  const blob = typeof contenido === "string" ? new Blob([contenido], { type: tipo }) : contenido;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000); // revocar de inmediato corta la descarga en algunos navegadores
  return { nombre };
}
