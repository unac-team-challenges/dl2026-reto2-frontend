import { useMemo } from "react";
import { molestias, molestiasAzar, rangoCreditos, robustez } from "@/lib/analisis";
import type { Datos, Escenario } from "@/lib/datos";
import { plan, tasas } from "@/lib/nucleo";
import { useEstado } from "@/stores/estado";

export type Paso = { perfil: number; paso: number; parte: number };

/** Estado de la campaña y cálculo con el núcleo en TypeScript. Lo comparten todas las vistas. */
export function useCampana(d: Datos) {
  const capacidad = useEstado((e) => e.capacidad);
  const forma = useEstado((e) => e.forma);
  const nivel = useEstado((e) => e.nivel);
  const gamma = useEstado((e) => e.gamma);
  const { setCapacidad, setNivel, setGamma, elegir: elegirEscenario } = useEstado.getState();
  const clientes = d.clientes;

  const t = useMemo(
    () => tasas(d.formas[forma], clientes, nivel, gamma),
    [d, clientes, forma, nivel, gamma],
  );
  const resultado = useMemo(() => {
    const p = plan(t, clientes, capacidad);
    const pasos: Paso[] = p.perfiles.map((perfil, k) => ({
      perfil, paso: k + 1, parte: p.partes[k],
    }));
    return { pasos, demanda: p.demanda, captado: p.captado, llamados: p.llamados, noMolestados: p.no_molestados };
  }, [t, clientes, capacidad]);

  const elegir = (e: Escenario) => elegirEscenario({ forma: e.forma, nivel: e.nivel, gamma: e.gamma });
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
