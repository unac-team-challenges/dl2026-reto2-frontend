import type { Datos, Escenario } from "./datos";
import { pct } from "./formato";
import { plan, tasas } from "./nucleo/nucleo_web";

/** Tasas de un escenario con el núcleo (las mismas que reproducen el envío a Kaggle). */
export function tasasDe(d: Datos, e: Escenario): number[] {
  return Array.from(tasas(new Float64Array(d.formas[e.forma]), new Uint32Array(d.clientes), e.nivel, e.gamma));
}

/** Fracción de la demanda real (`real`) que capta la lista armada con `lista` a la capacidad dada. */
export function captacion(lista: number[], real: number[], clientes: number[], capacidad: number): number {
  const p = plan(new Float64Array(lista), new Uint32Array(clientes), capacidad);
  const perfiles = Array.from(p.perfiles), partes = Array.from(p.partes);
  p.free();
  const demanda = real.reduce((a, t, i) => a + t * clientes[i], 0);
  return perfiles.reduce((a, i, k) => a + partes[k] * clientes[i] * real[i], 0) / demanda;
}

/** Huella de la lista: qué perfiles se llaman y en qué parte (el último puede ir en parte). */
function llamados(t: number[], clientes: number[], capacidad: number): string {
  const p = plan(new Float64Array(t), new Uint32Array(clientes), capacidad);
  const partes = Array.from(p.partes);
  const s = Array.from(p.perfiles)
    .map((i, k) => [i, partes[k]] as const)
    .filter(([, parte]) => parte > 0)
    .sort(([a], [b]) => a - b)
    .map(([i, parte]) => `${i}:${parte.toFixed(3)}`)
    .join();
  p.free();
  return s;
}

export type Prueba = { escenario: string; mismaLista: boolean; costo: number };

/**
 * ¿Cambia la lista si octubre sale como otro escenario? `costo` = puntos de captación que se pierden por llamar
 * con nuestra lista en vez de la mejor lista de ese escenario (0 si la lista es la misma).
 */
export function robustez(d: Datos, nuestra: number[], capacidad: number): Prueba[] {
  const base = llamados(nuestra, d.clientes, capacidad);
  return Object.entries(d.escenarios).map(([k, e]) => {
    const real = tasasDe(d, e);
    const mejor = captacion(real, real, d.clientes, capacidad);
    const costo = Math.max(0, mejor - captacion(nuestra, real, d.clientes, capacidad));
    return { escenario: k, mismaLista: llamados(real, d.clientes, capacidad) === base, costo };
  });
}

/** Llamadas a quien no quería el crédito por cada crédito colocado. */
export const molestias = (llamadas: number, creditos: number) => (llamadas - creditos) / creditos;

/** Lo mismo llamando al azar: de cada llamada, solo `nivel` termina en crédito. */
export const molestiasAzar = (nivel: number) => (1 - nivel) / nivel;

/** Créditos esperados si octubre tuviera el nivel de alguno de los meses de entrenamiento. */
export function rangoCreditos(d: Datos, total: number): [number, number] {
  const niveles = Object.values(d.evidencia.meses).map((m) => m.nivel);
  return [Math.min(...niveles) * total, Math.max(...niveles) * total];
}

/**
 * Fracción de toda la demanda esperada acumulada al recorrer `orden`, como si se siguiera llamando sin tope.
 * (El `acum_demanda` del núcleo solo suma lo llamado: queda plano en los perfiles que no se llaman.)
 */
export function acumulado(t: number[], clientes: number[], orden: number[]): number[] {
  const demanda = t.reduce((s, x, i) => s + x * clientes[i], 0);
  let suma = 0;
  return orden.map((i) => {
    suma += t[i] * clientes[i];
    return suma / demanda;
  });
}

/**
 * El plan en días de centro de llamadas. `ahorro` = llamadas que haría falta hacer al azar (cada una acierta con la
 * tasa media) para colocar los mismos créditos, menos las del plan. Sin dato válido por agente, no hay agentes.
 */
export function centroLlamadas(llamadas: number, creditos: number, tasaMedia: number, porAgente: number, dias = 20) {
  const ahorro = creditos / tasaMedia - llamadas;
  const valido = porAgente > 0;
  return {
    agentes: valido ? Math.ceil(llamadas / (porAgente * dias)) : 0,
    ahorro,
    diasAgente: valido ? ahorro / porAgente : 0,
  };
}

export type Motivo = { titulo: string; texto: string };

/**
 * Por qué un perfil tiene su probabilidad y por qué el plan lo llama o no, en bloques cortos. Solo usa las tasas, el
 * tamaño de cada perfil y el hallazgo documentado de la columna del 100 % (docs/mvp/01-reto-y-modelo.md).
 */
export function porQue(d: Datos, t: number[], i: number, s: { paso: number; parte: number }) {
  const { filas, columnas } = d.matriz, n = columnas.length, r = Math.floor(i / n), k = i % n;
  const media = (de: (j: number) => boolean) => {
    const js = t.map((_, j) => j).filter(de);
    return js.reduce((a, j) => a + t[j] * d.clientes[j], 0) / js.reduce((a, j) => a + d.clientes[j], 0);
  };
  const m = media(() => true), veces = t[i] / m;
  const frente = veces >= 1.05 ? `${veces.toFixed(1)} veces la media de la cartera (${pct(m, 1)})`
    : veces <= 0.95 ? `por debajo de la media de la cartera (${pct(m, 1)})` : `cerca de la media de la cartera (${pct(m, 1)})`;
  const col = (q: number) => media((j) => j % n === q);
  // «El que menos pide» solo si su columna es de verdad la más baja con los supuestos elegidos
  const minima = columnas.every((_, q) => col(k) <= col(q));
  const deuda = k === n - 1 ? `Toda su deuda ya está en este banco${minima ? ": es el grupo que menos crédito pide" : ""}.`
    : k < 2 ? "Más de la mitad de su deuda está en otros bancos: si no lo llamas primero, otro banco puede darle ese crédito."
      : "Reparte su deuda entre este banco y otros.";
  const delante = s.paso === 1 ? "es el perfil con más probabilidad"
    : s.paso === 2 ? "solo un perfil tiene más probabilidad" : `solo ${s.paso - 1} perfiles tienen más probabilidad`;
  const plan = s.parte >= 1
    ? `Se llama en el turno ${s.paso}: ${delante} y tu equipo alcanza a llamarlo.`
    : s.parte > 0
      ? `Se llama en el turno ${s.paso}, pero solo al ${pct(s.parte)} del perfil: ahí se acaba la capacidad de tu equipo.`
      : `No se llama: es el ${s.paso}.º por probabilidad y la capacidad de tu equipo se acaba antes. Si llamas a más clientes, entra.`;
  const motivos: Motivo[] = [
    { titulo: "Probabilidad", texto: `${pct(t[i], 1)}: ${frente}.` },
    { titulo: `Avance de cuotas ${filas[r]}`, texto: `Su fila promedia ${pct(media((j) => Math.floor(j / n) === r), 1)}.` },
    { titulo: `Deuda en el banco ${columnas[k]}`, texto: `${deuda} Su columna promedia ${pct(col(k), 1)}.` },
  ];
  return { motivos, plan };
}
