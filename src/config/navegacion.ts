export const VISTAS = {
  resumen: "Resumen",
  decision: "Decidir",
  llamadas: "Centro de llamadas",
  relieve: "Explorar en 3D",
  evidencia: "Cómo lo sabemos",
  banco: "Llevarlo al banco",
} as const;
export type Vista = keyof typeof VISTAS;

export type Area = { slug: string; nombre: string; vistas: Vista[] };

/** Cada área del banco ve solo sus pantallas; la primera es la que se abre al elegirla. */
export const AREAS: Area[] = [
  // Dentro de un área nada se repite: Resumen ya trae el 3D y las cifras; el centro de llamadas ya trae la lista
  { slug: "gerencia", nombre: "Gerencia", vistas: ["resumen", "evidencia"] },
  { slug: "campanas", nombre: "Campañas", vistas: ["decision", "relieve"] },
  { slug: "centro-de-llamadas", nombre: "Centro de llamadas", vistas: ["llamadas"] },
  { slug: "riesgos", nombre: "Riesgos", vistas: ["evidencia", "decision"] },
  { slug: "legal-y-tecnologia", nombre: "Legal y tecnología", vistas: ["banco", "evidencia"] },
];

/** Ruta válida más cercana a lo que pide la URL: área desconocida → Gerencia; vista que no es del área → la primera del área. */
export function resolverRuta(area?: string, vista?: string): { area: string; vista: Vista } {
  const a = AREAS.find((x) => x.slug === area) ?? AREAS[0];
  const v = a.vistas.find((x) => x === vista) ?? a.vistas[0];
  return { area: a.slug, vista: v };
}

/** Igual que `resolverRuta`, para el resto de una URL que no tiene la forma `/$area/$vista` (`gerencia`, `x/y/z`, …). */
export function resolverResto(resto: string): { area: string; vista: Vista } {
  const [area, vista] = resto.split("/");
  return resolverRuta(area, vista);
}
