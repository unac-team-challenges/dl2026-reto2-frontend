import { useMemo, useState } from "react";
import { molestias, molestiasAzar, rangoCreditos, robustez } from "./analisis";
import type { Datos, Escenario } from "./datos";
import { plan, tasas } from "./nucleo/nucleo_web";

export type Paso = { perfil: number; paso: number; parte: number; acumDemanda: number };

/** Estado de la campaña y cálculo con el núcleo en WASM. Lo comparten todas las vistas. */
export function useCampana(d: Datos) {
  const inicial = d.escenarios[d.por_defecto];
  const [capacidad, setCapacidad] = useState(0.25);
  const [forma, setForma] = useState(inicial.forma);
  const [nivel, setNivel] = useState(inicial.nivel);
  const [gamma, setGamma] = useState(inicial.gamma);
  const clientes = useMemo(() => new Uint32Array(d.clientes), [d]);

  const t = useMemo(
    () => Array.from(tasas(new Float64Array(d.formas[forma]), clientes, nivel, gamma)),
    [d, clientes, forma, nivel, gamma],
  );
  const resultado = useMemo(() => {
    const p = plan(new Float64Array(t), clientes, capacidad);
    const partes = Array.from(p.partes), acum = Array.from(p.acum_demanda);
    const pasos: Paso[] = Array.from(p.perfiles).map((perfil, k) => ({
      perfil, paso: k + 1, parte: partes[k], acumDemanda: acum[k],
    }));
    const r = { pasos, demanda: p.demanda, captado: p.captado, llamados: p.llamados, noMolestados: p.no_molestados };
    p.free();
    return r;
  }, [t, clientes, capacidad]);

  const elegir = (e: Escenario) => { setForma(e.forma); setNivel(e.nivel); setGamma(e.gamma); };
  const porPerfil = new Map(resultado.pasos.map((s) => [s.perfil, s]));
  const total = d.clientes.reduce((a, b) => a + b, 0);
  const pruebas = useMemo(() => robustez(d, t, capacidad), [d, t, capacidad]);
  const rango = useMemo(() => rangoCreditos(d, total), [d, total]);
  const creditos = resultado.captado * resultado.demanda;

  return {
    capacidad, setCapacidad, forma, nivel, setNivel, gamma, setGamma, elegir,
    t, porPerfil, total, ...resultado, pruebas, rango, creditos,
    molestias: molestias(resultado.llamados * total, creditos), molestiasAzar: molestiasAzar(nivel),
  };
}

export type Campana = ReturnType<typeof useCampana>;
