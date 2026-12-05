import { create } from "zustand";

type Entrada = { forma: string; nivel: number; gamma: number };

type Estado = Entrada & {
  /** Fracción de clientes que se puede llamar (0–1). */
  capacidad: number;
  guiaAbierta: boolean;
  /** El 3D queda montado tras la primera visita: desmontar el Canvas rompe las etiquetas Html de drei. */
  con3D: boolean;
  /** Fija el escenario por defecto al cargar `datos.json`. */
  iniciar: (e: Entrada) => void;
  setCapacidad: (v: number) => void;
  setNivel: (v: number) => void;
  setGamma: (v: number) => void;
  elegir: (e: Entrada) => void;
  abrirGuia: () => void;
  cerrarGuia: () => void;
  marcar3D: () => void;
};

/** Estado de la interfaz. Los datos del servidor van en TanStack Query, no aquí. */
export const useEstado = create<Estado>()((set) => ({
  forma: "",
  nivel: 0,
  gamma: 0,
  capacidad: 0.25,
  guiaAbierta: false,
  con3D: false,
  iniciar: ({ forma, nivel, gamma }) => set({ forma, nivel, gamma }),
  setCapacidad: (capacidad) => set({ capacidad }),
  setNivel: (nivel) => set({ nivel }),
  setGamma: (gamma) => set({ gamma }),
  elegir: ({ forma, nivel, gamma }) => set({ forma, nivel, gamma }),
  abrirGuia: () => set({ guiaAbierta: true }),
  cerrarGuia: () => set({ guiaAbierta: false }),
  marcar3D: () => set({ con3D: true }),
}));
