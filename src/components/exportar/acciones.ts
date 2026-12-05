import { fechaIso } from "@/lib/exportar/formatos";

/** Abre el cuadro de impresión (ahí se elige «Guardar como PDF»). El título del documento sugiere el nombre del PDF. */
export function imprimirInforme(ahora: Date = new Date()): void {
  const antes = document.title;
  document.title = `Plan de llamadas ${fechaIso(ahora)}`;
  window.addEventListener("afterprint", () => { document.title = antes; }, { once: true });
  window.print();
}

/** Copia texto al portapapeles; sin `navigator.clipboard` (http, webviews viejos) usa un textarea y `execCommand`. */
export async function copiarTexto(texto: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return;
    } catch {
      // permiso denegado o documento sin foco: se prueba el método antiguo
    }
  }
  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  const activo = document.activeElement as HTMLElement | null;
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, texto.length);
  let copiado = false;
  try {
    copiado = document.execCommand("copy");
  } finally {
    area.remove();
    activo?.focus();
  }
  if (!copiado) throw new Error("No pude copiar al portapapeles: selecciona el texto y cópialo a mano.");
}
