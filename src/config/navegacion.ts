export const VISTAS = {
  resumen: "Resumen",
  decision: "Decidir",
  llamadas: "Centro de llamadas",
  relieve: "Explorar en 3D",
  evidencia: "Cómo lo sabemos",
  banco: "Llevarlo al banco",
} as const;
export type Vista = keyof typeof VISTAS;
