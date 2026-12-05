import { molestias, molestiasAzar } from "@/lib/analisis";
import { armarCsv, campo } from "@/lib/csv";
import { fmt, pct } from "@/lib/formato";
import { calcularPlan, type Entrada } from "./plan";

/** AAAA-MM-DD en hora local (no UTC: a las 8 p. m. en Lima ya sería «mañana»). */
export function fechaIso(ahora: Date = new Date()): string {
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}

export const nombreArchivo = (base: string, extension: string, ahora?: Date) =>
  `${base}-${fechaIso(ahora)}.${extension}`;

/** CSV del plan para el marcador: el mismo de siempre (`armarCsv`). */
export const csvPlan = (e: Entrada): string =>
  armarCsv(e.perfiles, e.forma, e.clientes, e.nivel, e.gamma, e.capacidad);

/** Como `campo`, pero también entre comillas si trae `;` (el separador del CSV para Excel). */
function campoExcel(v: string): string {
  const s = campo(v);
  return s.startsWith('"') || !s.includes(";") ? s : `"${s}"`;
}

/** Marca de orden de bytes UTF-8: sin ella Excel lee mal las tildes. */
const BOM = String.fromCharCode(0xfeff);

const decimalComa = (x: number, d: number) => x.toFixed(d).replace(".", ",");

/** CSV para Excel en español: BOM UTF-8 (tildes), `;` como separador, coma decimal y saltos CRLF. */
export function csvExcel(e: Entrada): string {
  const p = calcularPlan(e);
  const filas = p.filas.map((f) =>
    [f.turno, campoExcel(f.perfil), f.llamar, decimalComa(100 * f.probabilidad, 2), f.clientes].join(";"),
  );
  const encabezado = "Turno;Perfil;Clientes a llamar;Probabilidad %;Clientes del perfil";
  return `${BOM}${[encabezado, ...filas].join("\r\n")}\r\n`;
}

const redondea = (x: number) => Number(x.toFixed(6));

/** JSON del plan con metadatos, para integrarlo con otros sistemas. */
export function jsonPlan(e: Entrada, ahora: Date = new Date()): string {
  const p = calcularPlan(e);
  const salida = {
    version: 1,
    generado: ahora.toISOString(),
    fecha: fechaIso(ahora),
    modelo: {
      nombre: e.modelo,
      formula: "tasa = nivel · forma^γ, normalizada a media 1 ponderada por clientes y recortada a [0, 1]",
    },
    capacidad: e.capacidad,
    supuestos: { nivel: e.nivel, gamma: e.gamma, forma: e.formaNombre },
    resumen: {
      clientes_total: p.totalClientes,
      clientes_a_llamar: p.llamadas,
      perfiles_con_llamadas: p.perfilesConLlamadas,
      creditos_esperados_si_se_llama_a_todos: redondea(p.demanda),
      creditos_esperados_con_el_plan: redondea(p.creditos),
      parte_de_la_demanda_captada: redondea(p.captado),
    },
    plan: p.filas.map((f) => ({
      turno: f.turno,
      perfil: f.perfil,
      parte: redondea(f.parte),
      probabilidad: redondea(f.probabilidad),
      clientes_a_llamar: f.llamar,
      clientes_perfil: f.clientes,
    })),
  };
  return `${JSON.stringify(salida, null, 2)}\n`;
}

/** Texto plano de seis líneas con las cifras clave, para pegar en un correo o un chat. */
export function resumenTexto(e: Entrada, ahora: Date = new Date()): string {
  const p = calcularPlan(e);
  const primeros = p.filas.filter((f) => f.parte > 0).slice(0, 3).map((f) => f.perfil);
  const orden =
    primeros.length === 0
      ? "Con esta capacidad no se llama a ningún perfil."
      : `Se llama a ${p.perfilesConLlamadas} de ${e.perfiles.length} perfiles; se empieza por ${primeros.join(", ")}.`;
  const sobra = molestias(p.llamadas, p.creditos);
  const azar = molestiasAzar(e.nivel);
  const costo =
    Number.isFinite(sobra) && Number.isFinite(azar)
      ? `Cada crédito cuesta unas ${sobra.toFixed(1)} llamadas sin interés (al azar serían ${azar.toFixed(1)}).`
      : "No hay créditos esperados con este plan: no se puede calcular el costo por crédito.";
  return [
    `Plan de llamadas de la campaña, ${fechaIso(ahora)}`,
    `Capacidad: ${pct(e.capacidad)} de los clientes (${fmt(p.llamadas)} llamadas de ${fmt(p.totalClientes)}).`,
    orden,
    `Se captan unos ${fmt(p.creditos)} créditos: ${pct(p.captado)} de los ${fmt(p.demanda)} esperados.`,
    costo,
    `Supuestos: modelo «${e.modelo}», nivel ${pct(e.nivel)}, γ ${e.gamma}, forma «${e.formaNombre}».`,
  ].join("\n");
}
