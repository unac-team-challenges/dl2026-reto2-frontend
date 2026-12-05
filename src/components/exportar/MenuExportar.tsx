import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { csvExcel, csvPlan, fechaIso, jsonPlan, nombreArchivo, resumenTexto } from "@/lib/exportar/formatos";
import { entradaDe } from "@/lib/exportar/plan";
import { copiarTexto, imprimirInforme } from "./acciones";
import { descargarArchivo, type ResultadoDescarga } from "./descargar";
import { exportarPng } from "./png";
import "./exportar.css";

type Id = "csv" | "excel" | "json" | "png" | "pdf" | "copiar";
type Opcion = { id: Id; nombre: string; ext: string; descripcion: string };

const OPCIONES: Opcion[] = [
  { id: "csv", nombre: "CSV del plan", ext: ".csv", descripcion: "Lista para el marcador: paso, perfil, parte, tasa y clientes a llamar." },
  { id: "excel", nombre: "Excel", ext: ".csv", descripcion: "Abre directo en Excel en español: tildes y columnas con encabezados legibles." },
  { id: "json", nombre: "JSON con metadatos", ext: ".json", descripcion: "El plan con modelo, capacidad, fecha y supuestos, para otros sistemas." },
  { id: "png", nombre: "Imagen del mapa", ext: ".png", descripcion: "El mapa de bloques tal como se ve, a doble resolución." },
  { id: "pdf", nombre: "Informe PDF", ext: ".pdf", descripcion: "Abre la impresión con una página limpia; elige «Guardar como PDF»." },
  { id: "copiar", nombre: "Copiar resumen", ext: "texto", descripcion: "Seis líneas con las cifras clave para pegar en un correo o chat." },
];
const SIN_MAPA = "Abre la vista con el mapa para exportarlo.";
const MARGEN = 8;

type Aviso = { ok?: string; ruta?: string; sha256?: string; error?: string };

/** Mantiene un panel flotante dentro de la pantalla: lo corre en horizontal y, si abajo no cabe, lo abre hacia arriba. */
function ajustarEnPantalla(el: HTMLElement, ancla: HTMLElement) {
  el.style.translate = "";
  delete el.dataset.arriba;
  const a = ancla.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (r.bottom > innerHeight - MARGEN && a.top - r.height - MARGEN > MARGEN) el.dataset.arriba = "";
  if (r.left < MARGEN) el.style.translate = `${MARGEN - r.left}px`;
  else if (r.right > innerWidth - MARGEN) el.style.translate = `${innerWidth - MARGEN - r.right}px`;
}

/** «Exportar ▾»: menú accesible con seis formas de sacar el plan (web y escritorio). */
export function MenuExportar({ d, c }: { d: Datos; c: Campana }) {
  const [abierto, setAbierto] = useState(false);
  const [hayMapa, setHayMapa] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const avisos = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const primero = useRef(0);
  const idMenu = useId();

  const abrir = (indice: number) => {
    primero.current = indice;
    setAviso(null);
    setHayMapa(!!document.getElementById("mapa-bloques"));
    setAbierto(true);
  };
  const cerrar = (devolverFoco: boolean) => {
    setAbierto(false);
    if (devolverFoco) boton.current?.focus();
  };

  // Foco inicial dentro del menú y posición dentro de la pantalla
  useLayoutEffect(() => {
    if (!abierto || !menu.current || !boton.current) return;
    ajustarEnPantalla(menu.current, boton.current);
    items.current[primero.current]?.focus();
  }, [abierto]);
  useLayoutEffect(() => {
    if (aviso && avisos.current && boton.current) ajustarEnPantalla(avisos.current, boton.current);
  }, [aviso]);

  // Clic o toque fuera cierra
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("pointerdown", fuera);
    return () => document.removeEventListener("pointerdown", fuera);
  }, [abierto]);

  // La confirmación simple se retira sola; la que trae ruta o un error se queda hasta cerrarla
  useEffect(() => {
    if (!aviso?.ok || aviso.ruta) return;
    const t = setTimeout(() => setAviso(null), 6000);
    return () => clearTimeout(t);
  }, [aviso]);

  const ejecutar = async (o: Opcion) => {
    cerrar(true);
    setOcupado(true);
    try {
      const e = entradaDe(d, c);
      const ahora = new Date();
      let r: ResultadoDescarga | null = null;
      let ok = "";
      switch (o.id) {
        case "csv":
          r = await descargarArchivo(nombreArchivo("plan-llamadas", "csv", ahora), csvPlan(e), "text/csv;charset=utf-8", { nativo: true });
          break;
        case "excel":
          r = await descargarArchivo(nombreArchivo("plan-llamadas-excel", "csv", ahora), csvExcel(e), "text/csv;charset=utf-8");
          break;
        case "json":
          r = await descargarArchivo(nombreArchivo("plan-llamadas", "json", ahora), jsonPlan(e, ahora), "application/json");
          break;
        case "png": {
          const svg = document.getElementById("mapa-bloques");
          if (!(svg instanceof SVGSVGElement)) throw new Error(SIN_MAPA);
          r = await exportarPng(svg, nombreArchivo("mapa-bloques", "png", ahora));
          break;
        }
        case "pdf":
          imprimirInforme(ahora);
          ok = `informe-campana-${fechaIso(ahora)}.pdf (en el cuadro de impresión, elige «Guardar como PDF»)`;
          break;
        case "copiar":
          await copiarTexto(resumenTexto(e, ahora));
          ok = "resumen copiado al portapapeles";
          break;
      }
      setAviso(r ? { ok: r.nombre, ruta: r.ruta, sha256: r.sha256 } : { ok });
    } catch (err) {
      setAviso({ error: err instanceof Error ? err.message : String(err) });
    } finally {
      setOcupado(false);
    }
  };

  const alTeclearBoton = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      abrir(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      abrir(OPCIONES.length - 1);
    }
  };

  const alTeclearMenu = (e: React.KeyboardEvent) => {
    const actual = items.current.indexOf(document.activeElement as HTMLButtonElement);
    const ir = (i: number) => {
      e.preventDefault();
      items.current[(i + OPCIONES.length) % OPCIONES.length]?.focus();
    };
    if (e.key === "ArrowDown") ir(actual + 1);
    else if (e.key === "ArrowUp") ir(actual < 0 ? OPCIONES.length - 1 : actual - 1);
    else if (e.key === "Home") ir(0);
    else if (e.key === "End") ir(OPCIONES.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cerrar(true);
    } else if (e.key === "Tab") cerrar(false);
  };

  return (
    <div className="menu-exp" ref={raiz} data-no-imprimir>
      <button
        type="button"
        ref={boton}
        className="menu-exp-boton"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? idMenu : undefined}
        aria-busy={ocupado || undefined}
        disabled={ocupado}
        onClick={() => (abierto ? cerrar(false) : abrir(0))}
        onKeyDown={alTeclearBoton}
      >
        Exportar <span aria-hidden="true">▾</span>
      </button>

      {abierto && (
        <div className="menu-exp-menu" id={idMenu} role="menu" aria-label="Exportar el plan" ref={menu} onKeyDown={alTeclearMenu}>
          {OPCIONES.map((o, i) => {
            const motivo = o.id === "png" && !hayMapa ? SIN_MAPA : null;
            return (
              <button
                key={o.id}
                type="button"
                role="menuitem"
                className="menu-exp-op"
                tabIndex={-1}
                ref={(el) => {
                  items.current[i] = el;
                }}
                aria-disabled={motivo ? true : undefined}
                aria-describedby={`${idMenu}-${o.id}`}
                onClick={() => {
                  if (!motivo) void ejecutar(o);
                }}
              >
                <span className="menu-exp-nombre">
                  {o.nombre}
                  <span className="menu-exp-ext">{o.ext}</span>
                </span>
                <span className="menu-exp-desc" id={`${idMenu}-${o.id}`}>
                  {motivo ? `No disponible. ${motivo}` : o.descripcion}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* La región en vivo existe siempre; solo cambia su contenido, así los lectores de pantalla lo anuncian */}
      <div className="menu-exp-avisos" aria-live="polite" role="status" ref={avisos}>
        {aviso && (
          <div className="menu-exp-aviso" data-error={aviso.error ? "" : undefined}>
            {aviso.error ? (
              <p>{aviso.error}</p>
            ) : (
              <p>
                <strong>Listo:</strong> {aviso.ok}
              </p>
            )}
            {aviso.ruta && (
              <p>
                Guardada en <code>{aviso.ruta}</code>
              </p>
            )}
            {aviso.sha256 && (
              <p>
                SHA-256 <code>{aviso.sha256}</code>
              </p>
            )}
            {(aviso.ruta || aviso.error) && (
              <button type="button" className="menu-exp-cerrar" aria-label="Cerrar aviso" onClick={() => setAviso(null)}>
                ×
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
