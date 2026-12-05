import type { Campana } from "@/hooks/campana";
import { captacion } from "@/lib/analisis";
import type { Datos } from "@/lib/datos";
import { fmt, pct } from "@/lib/formato";

export type Pregunta = { texto: string; responder: (d: Datos, c: Campana) => string };

// Sin modelo de lenguaje: cada respuesta se arma solo con cifras que la app ya calculó, así no puede inventar.

const primero = (c: Campana) => c.pasos[0];
const llamados = (c: Campana) => c.pasos.filter((s) => s.parte > 0);
const nombre = (d: Datos, i: number) => d.perfiles[i];
const describir = (d: Datos, i: number) => {
  const { filas, columnas } = d.matriz, n = columnas.length;
  return `avance de cuotas ${filas[Math.floor(i / n)]} y ${columnas[i % n]} de su deuda en este banco`;
};

const PORQUE: Pregunta = {
  texto: "¿Por qué estos perfiles?",
  responder: (d, c) => {
    const l = llamados(c);
    return `Son los ${l.length} de mayor probabilidad de tomar un crédito en octubre: `
      + `${l.map((s) => `${nombre(d, s.perfil)} (${pct(c.t[s.perfil], 1)})`).join(", ")}. `
      + `La media de toda la cartera es ${pct(c.nivel, 1)}.`;
  },
};

const AZAR: Pregunta = {
  texto: "¿Cuánto mejor que llamar al azar?",
  responder: (_d, c) => {
    const azar = c.capacidad * c.demanda, extra = c.creditos - azar;
    return `Llamando a ${fmt(c.llamados * c.total)} clientes, tu lista llega a ≈ ${fmt(c.creditos)} que tomarían un `
      + `crédito; al azar serían ≈ ${fmt(azar)}. Son ${fmt(extra)} más (${pct(extra / azar)} más) con las mismas `
      + `llamadas.`;
  },
};

const SEGURA: Pregunta = {
  texto: "¿Qué tan segura es la lista?",
  responder: (_d, c) => {
    const iguales = c.pruebas.filter((p) => p.mismaLista).length;
    const peor = Math.max(...c.pruebas.map((p) => p.costo));
    return `A quién llamar casi no cambia: la lista es la misma en ${iguales} de ${c.pruebas.length} escenarios de `
      + `octubre, y en el peor se pierden ${(100 * peor).toFixed(2)} puntos de los créditos. Lo incierto es cuántos `
      + `créditos habrá en total: entre ${fmt(c.rango[0])} y ${fmt(c.rango[1])} si octubre se parece a mayo–agosto.`;
  },
};

const PRIMERO: Pregunta = {
  texto: "¿Por qué el primero va primero?",
  responder: (d, c) => {
    const i = primero(c).perfil;
    return `${nombre(d, i)} tiene ${describir(d, i)}. Su probabilidad es ${pct(c.t[i], 1)}, la más alta de los `
      + `${d.perfiles.length} perfiles, frente a ${pct(c.nivel, 1)} de media.`;
  },
};

const DOBLE: Pregunta = {
  texto: "¿Qué pasa si llamo al doble?",
  responder: (d, c) => {
    const doble = Math.min(1, 2 * c.capacidad);
    if (doble === c.capacidad) return "Ya estás llamando a todos los clientes: no hay a quién más llamar.";
    const creditos = captacion(c.t, c.t, d.clientes, doble) * c.demanda;
    const extra = creditos - c.creditos, llamadas = (doble - c.capacidad) * c.total;
    return `Pasarías de ${fmt(c.capacidad * c.total)} a ${fmt(doble * c.total)} llamadas y de ≈ ${fmt(c.creditos)} a `
      + `≈ ${fmt(creditos)} créditos. Las ${fmt(llamadas)} llamadas nuevas rinden ${pct(extra / llamadas, 1)} cada una, `
      + `menos que las primeras (${pct(c.creditos / (c.capacidad * c.total), 1)}): los perfiles que se suman son los de `
      + `menor probabilidad.`;
  },
};

const PARTE: Pregunta = {
  texto: "¿Por qué un perfil se llama solo en parte?",
  responder: (d, c) => {
    const s = c.pasos.find((p) => p.parte > 0 && p.parte < 1);
    if (!s) return "Con esta capacidad ningún perfil queda a medias: la lista cubre perfiles completos.";
    return `A ${nombre(d, s.perfil)} solo llega el ${pct(s.parte)} de sus clientes: ahí se acaba la capacidad de tu `
      + `equipo. Si puedes llamar a más, ese perfil es el siguiente en completarse.`;
  },
};

const MOLESTIAS: Pregunta = {
  texto: "¿Qué son las «llamadas sin interés»?",
  responder: (_d, c) =>
    `Por cada crédito que se coloca, tu lista hace ${c.molestias.toFixed(1)} llamadas a gente que no lo quería; al `
    + `azar serían ${c.molestiasAzar.toFixed(1)}. Menos llamadas inútiles es menos costo y menos clientes molestos.`,
};

const ALTURA: Pregunta = {
  texto: "¿Qué muestra la altura?",
  responder: (d) =>
    `La altura del relieve en cada perfil es su tasa de crédito en el mes que elijas: la real de mayo a agosto y la `
    + `estimada para octubre. Los ${d.perfiles.length} perfiles están en la misma cuadrícula que la pantalla Decidir.`,
};

const JULIO: Pregunta = {
  texto: "¿Por qué los meses suben y bajan?",
  responder: (d) => {
    const m = Object.entries(d.evidencia.meses).map(([mes, v]) => `${mes}: ${pct(v.nivel, 1)}`).join(", ");
    return `La tasa media de la cartera cambia de un mes a otro (${m}). El orden de los perfiles casi no cambia; por `
      + `eso la lista es segura y el número de créditos se da como rango.`;
  },
};

const BASE: Pregunta = {
  texto: "¿Qué tan bueno es frente a no tener modelo?",
  responder: (d) => {
    const b = d.evidencia.linea_base;
    return `Repetir la tasa de los meses pasados se equivoca ${(100 * b.historica).toFixed(1)} puntos por perfil; el `
      + `modelo, ${(100 * b.modelo).toFixed(1)}: ${(b.historica / b.modelo).toFixed(1)} veces menos. Se probó en mayo, `
      + `junio y agosto, prediciendo cada mes sin verlo.`;
  },
};

const KAGGLE: Pregunta = {
  texto: "¿Cómo les fue en Kaggle?",
  responder: (d) => {
    const k = d.por_defecto, e = d.escenarios[k];
    return `El centro del modelo (${k}) tuvo un error de ${e.mae_privado.toFixed(6)} en el ranking privado; el 1.º de la `
      + `competencia, ${d.kaggle.privado_primero.toFixed(6)}. Menor es mejor.`;
  },
};

const DATOS: Pregunta = {
  texto: "¿Usa datos personales?",
  responder: (d) =>
    `No. La app solo tiene totales por perfil: cuántos clientes hay en cada uno de los ${d.perfiles.length} perfiles y `
    + `su tasa. Ningún nombre, documento ni fila de un cliente, y nada sale de esta computadora.`,
};

const MES: Pregunta = {
  texto: "¿Cada cuánto se actualiza?",
  responder: () =>
    "Una vez al mes, cuando llega el corte nuevo: se reentrena el modelo, se regenera el archivo de la app y la lista "
    + "nueva queda atada a la versión del código que la produjo.",
};

export const PREGUNTAS: Record<string, Pregunta[]> = {
  resumen: [PORQUE, AZAR, SEGURA],
  decision: [PRIMERO, DOBLE, PARTE, MOLESTIAS],
  llamadas: [MOLESTIAS, DOBLE, PARTE],
  relieve: [ALTURA, JULIO],
  evidencia: [BASE, KAGGLE, DATOS],
  banco: [DATOS, MES, SEGURA],
};
