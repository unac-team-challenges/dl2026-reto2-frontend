import { Html } from "@react-three/drei";
import { pct } from "@/lib/formato";
import type { Paleta } from "./paleta";
import { ALTO, MARGEN, PASO, PISO } from "./terreno";

// Las etiquetas Html no se ocultan tras las barras: van del lado de la cámara (derecha y frente)
const X0 = -2.5 * PASO - MARGEN, X1 = 2.5 * PASO + MARGEN, Z1 = 2 * PASO + MARGEN;
const TICK = 0.22; // largo de las marcas de la regla de altura
const A_LA_IZQUIERDA = { transform: "translate3d(calc(-100% - 6px), -50%, 0)" }; // el número queda a la izquierda de la regla

/** Etiquetas de filas y columnas y una regla de altura con la tasa más baja y la más alta. Los títulos de los ejes van
 * fuera del 3D (`TitulosEjes`): dentro, la perspectiva los pisaba con las etiquetas. */
export function Ejes({ filas, columnas, lo, max, paleta }: {
  filas: string[]; columnas: string[]; lo: number; max: number; paleta: Paleta;
}) {
  return (
    <group>
      <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[5 * PASO + 2 * MARGEN, 4 * PASO + 2 * MARGEN]} />
        <meshBasicMaterial color={paleta.suelo} />
      </mesh>
      {filas.map((f, r) => (
        <Html key={f} position={[X1 + 0.3, 0, (r - 1.5) * PASO]} center className="relieve-eje">{f}</Html>
      ))}
      {columnas.map((c, k) => (
        <Html key={c} position={[(k - 2) * PASO, 0, Z1 + 0.28]} center className="relieve-eje">{c}</Html>
      ))}
      {/* Regla de altura: de la tasa más baja (torre más baja) a la más alta (torre más alta) de todos los meses */}
      <mesh position={[X0, (ALTO + PISO) / 2, 1.5 * PASO]}>
        <boxGeometry args={[0.02, ALTO - PISO, 0.02]} />
        <meshBasicMaterial color={paleta.eje} />
      </mesh>
      {[PISO, ALTO].map((y) => (
        <mesh key={y} position={[X0 + TICK / 2, y, 1.5 * PASO]}>
          <boxGeometry args={[TICK, 0.02, 0.02]} />
          <meshBasicMaterial color={paleta.eje} />
        </mesh>
      ))}
      <Html position={[X0, PISO, 1.5 * PASO]} style={A_LA_IZQUIERDA} className="relieve-eje">{pct(lo, 1)}</Html>
      <Html position={[X0, ALTO, 1.5 * PASO]} style={A_LA_IZQUIERDA} className="relieve-eje">{pct(max, 1)}</Html>
    </group>
  );
}
