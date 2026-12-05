import type { Datos } from "@/lib/datos";
import { cerca } from "@/lib/formato";
import { plan as armarPlan, tasas } from "@/lib/nucleo";

/** Lo mínimo de la campaña que necesita el plan (lib no importa el tipo `Campana` de hooks; `Campana` lo cumple). */
export type ParametrosCampana = { forma: string; nivel: number; gamma: number; capacidad: number };

/** Todo lo que hace falta para sacar el plan, sin depender de React: lo arma `entradaDe` y lo consumen las funciones puras. */
export type Entrada = {
  perfiles: string[];
  /** Forma del escenario elegido: un valor por perfil. */
  forma: number[];
  formaNombre: string;
  /** Nombre del escenario si nivel, γ y forma coinciden con uno publicado; si no, «Personalizado». */
  modelo: string;
  clientes: number[];
  nivel: number;
  gamma: number;
  /** Fracción 0–1 de los clientes a los que se puede llamar. */
  capacidad: number;
};

export type FilaPlan = {
  turno: number;
  perfil: string;
  /** Fracción 0–1 de los clientes del perfil a los que se llama. */
  parte: number;
  /** Tasa de interés esperada del perfil, 0–1. */
  probabilidad: number;
  llamar: number;
  clientes: number;
};

export type PlanCalculado = {
  filas: FilaPlan[];
  totalClientes: number;
  /** Clientes a llamar en total (suma de `llamar`). */
  llamadas: number;
  /** Créditos esperados si se llamara a todos. */
  demanda: number;
  /** Créditos esperados con este plan. */
  creditos: number;
  /** Fracción de la demanda que capta el plan. */
  captado: number;
  perfilesConLlamadas: number;
};

export function entradaDe(d: Datos, c: ParametrosCampana): Entrada {
  const forma = d.formas[c.forma];
  if (!forma) throw new Error(`No hay forma «${c.forma}» en los datos.`);
  const esc = Object.values(d.escenarios).find(
    (e) => e.forma === c.forma && cerca(e.nivel, c.nivel) && cerca(e.gamma, c.gamma),
  );
  return {
    perfiles: d.perfiles,
    forma,
    formaNombre: c.forma,
    modelo: esc?.nombre ?? "Personalizado",
    clientes: d.clientes,
    nivel: c.nivel,
    gamma: c.gamma,
    capacidad: c.capacidad,
  };
}

/** Plan en filas, de mayor a menor tasa. Lanza un Error en español si las entradas no cuadran. */
export function calcularPlan(e: Entrada): PlanCalculado {
  const n = e.perfiles.length;
  if (n === 0 || e.forma.length !== n || e.clientes.length !== n) {
    throw new Error(`Se esperaba un valor por perfil: ${n} perfiles, ${e.forma.length} formas y ${e.clientes.length} conteos de clientes.`);
  }
  if (!(e.capacidad >= 0 && e.capacidad <= 1)) throw new Error(`Capacidad fuera de [0, 1]: ${e.capacidad}.`);
  if (!Number.isFinite(e.nivel) || !Number.isFinite(e.gamma)) throw new Error("Nivel y γ deben ser números finitos.");
  const t = tasas(e.forma, e.clientes, e.nivel, e.gamma);
  const p = armarPlan(t, e.clientes, e.capacidad);
  const filas = p.perfiles.map((i, k): FilaPlan => ({
    turno: k + 1,
    perfil: e.perfiles[i],
    parte: p.partes[k],
    probabilidad: t[i],
    llamar: Math.round(p.partes[k] * e.clientes[i]),
    clientes: e.clientes[i],
  }));
  return {
    filas,
    totalClientes: e.clientes.reduce((a, b) => a + b, 0),
    llamadas: filas.reduce((a, f) => a + f.llamar, 0),
    demanda: p.demanda,
    creditos: p.captado * p.demanda,
    captado: p.captado,
    perfilesConLlamadas: filas.filter((f) => f.parte > 0).length,
  };
}
