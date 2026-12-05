import { descargarArchivo, type ResultadoDescarga } from "./descargar";

const SVG_NS = "http://www.w3.org/2000/svg";
/** Las variables CSS no viajan al serializar el SVG: se copia el valor ya calculado de estas propiedades. */
export const PROPIEDADES = [
  "fill", "stroke", "color", "font-family", "font-size", "font-weight", "opacity",
  "stroke-width", "stroke-dasharray", "fill-opacity", "stroke-opacity", "text-anchor",
  "stop-color", "stop-opacity", "display", "visibility",
] as const;
/** Tope por lado: más allá, algunos navegadores devuelven un canvas vacío. */
const MAX_LADO = 8192;

type Estilo = Pick<CSSStyleDeclaration, "getPropertyValue">;

/** Copia los estilos calculados de cada nodo de `origen` al nodo equivalente de `clon` (mismo orden de árbol). */
export function hornearEstilos(
  origen: Element,
  clon: Element,
  estiloDe: (el: Element) => Estilo = (el) => getComputedStyle(el),
): void {
  const de = [origen, ...origen.querySelectorAll("*")];
  const a = [clon, ...clon.querySelectorAll("*")];
  de.forEach((nodo, i) => {
    const destino = a[i] as SVGElement | undefined;
    if (!destino) return;
    const calculado = estiloDe(nodo);
    for (const p of PROPIEDADES) {
      const v = calculado.getPropertyValue(p);
      if (v) destino.style.setProperty(p, v);
    }
  });
}

function cargarImagen(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, falla) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => falla(new Error("No pude convertir el mapa en imagen."));
    img.src = src;
  });
}

/** Dibuja el SVG en un canvas a 2× con el fondo del papel y baja el PNG. */
export async function exportarPng(svg: SVGSVGElement, nombre: string): Promise<ResultadoDescarga> {
  const caja = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const ancho = Math.round(caja.width || vb?.width || 0);
  const alto = Math.round(caja.height || vb?.height || 0);
  if (!(ancho > 0 && alto > 0)) throw new Error("El mapa no tiene tamaño visible: ábrelo en pantalla y vuelve a exportar.");

  const clon = svg.cloneNode(true) as SVGSVGElement;
  hornearEstilos(svg, clon);
  clon.setAttribute("xmlns", SVG_NS);
  clon.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clon.setAttribute("width", String(ancho));
  clon.setAttribute("height", String(alto));
  if (!clon.hasAttribute("viewBox")) clon.setAttribute("viewBox", `0 0 ${ancho} ${alto}`);
  const xml = new XMLSerializer().serializeToString(clon);

  const imagen = await cargarImagen(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`);
  const escala = Math.min(2, MAX_LADO / Math.max(ancho, alto));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(ancho * escala);
  canvas.height = Math.round(alto * escala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Este navegador no puede dibujar la imagen.");
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--papel").trim() || "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/png"));
  if (!blob) throw new Error("No pude generar el PNG.");
  return descargarArchivo(nombre, blob, "image/png");
}
