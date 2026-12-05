/** Iconos de línea de las pantallas (24 × 24, trazo de 1.7). Decorativos: el nombre accesible es el de la pantalla. */
const RUTAS: Record<string, string> = {
  resumen: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  decision: "M4 6h9M4 12h9M4 18h6M16.5 15.5l2 2 3.5-4.5",
  llamadas: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z",
  relieve: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  evidencia: "M4 20h16M7 20v-7M12 20V5M17 20V10",
  banco: "M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6",
  mapa: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14",
};

export function Icono({ nombre }: { nombre: string }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true"><path d={RUTAS[nombre] ?? "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"} /></svg>
  );
}
