import type { Datos, Escenario } from "./datos";
import { plan, tasas } from "./nucleo";

/** Tasas de un escenario con el núcleo (las mismas que reproducen el envío a Kaggle). */
export function tasasDe(d: Datos, e: Escenario): number[] {
  return tasas(d.formas[e.forma], d.clientes, e.nivel, e.gamma);
}

/** Fracción de la demanda real (`real`) que capta la lista armada con `lista` a la capacidad dada. */
export function captacion(lista: number[], real: number[], clientes: number[], capacidad: number): number {
  const { perfiles, partes } = plan(lista, clientes, capacidad);
  const demanda = real.reduce((a, t, i) => a + t * clientes[i], 0);
  return perfiles.reduce((a, i, k) => a + partes[k] * clientes[i] * real[i], 0) / demanda;
}

/** Huella de la lista: qué perfiles se llaman y en qué parte (el último puede ir en parte). */
function llamados(t: number[], clientes: number[], capacidad: number): string {
  const { perfiles, partes } = plan(t, clientes, capacidad);
  return perfiles
    .map((i, k) => [i, partes[k]] as const)
    .filter(([, parte]) => parte > 0)
    .sort(([a], [b]) => a - b)
    .map(([i, parte]) => `${i}:${parte.toFixed(3)}`)
    .join();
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
