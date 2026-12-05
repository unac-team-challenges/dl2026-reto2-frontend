import { Html } from "@react-three/drei";
import { pct } from "../../formato";
import type { Paleta } from "./paleta";
import { ALTO, LADERA, PASO } from "./terreno";

// Las etiquetas Html no se ocultan tras las barras: van del lado de la cámara (derecha y frente)
const X0 = -2.5 * PASO - LADERA, X1 = 2.5 * PASO + LADERA, Z1 = 2 * PASO + LADERA;

/** Etiquetas de filas, columnas y una regla de altura con la tasa máxima. */
export function Ejes({ filas, columnas, max, paleta }: {
  filas: string[]; columnas: string[]; max: number; paleta: Paleta;
}) {
  return (
    <group>
      <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[5 * PASO + 2 * LADERA, 4 * PASO + 2 * LADERA]} />
        <meshBasicMaterial color={paleta.suelo} />
      </mesh>
      {filas.map((f, r) => (
        <Html key={f} position={[X1 + 0.35, 0, (r - 1.5) * PASO]} center className="relieve-eje">{f}</Html>
      ))}
      <Html position={[X1 + 0.5, 0, -2.4 * PASO]} center className="relieve-eje relieve-titulo">
        Avance de cuotas ↓
      </Html>
      {columnas.map((c, k) => (
        <Html key={c} position={[(k - 2) * PASO, 0, Z1 + 0.3]} center className="relieve-eje">{c}</Html>
      ))}
      <Html position={[0, 0, Z1 + 0.9]} center className="relieve-eje relieve-titulo">
        Deuda en el banco →
      </Html>
      <mesh position={[X0, ALTO / 2, -2 * PASO]}>
        <boxGeometry args={[0.02, ALTO, 0.02]} />
        <meshBasicMaterial color={paleta.eje} />
      </mesh>
      <Html position={[X0, ALTO + 0.25, -2 * PASO]} center className="relieve-eje">{pct(max, 1)}</Html>
    </group>
  );
}
