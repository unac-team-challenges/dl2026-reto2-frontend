import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export const PASO = 1.1; // separación entre centros de barra
export const ALTO = 3; // altura de la tasa más alta de todos los meses

// Caja unitaria con la base en y = 0: escalar en y es poner la altura.
const caja = new THREE.BoxGeometry(0.8, 1, 0.8).translate(0, 0.5, 0);
const tapaGeo = new THREE.BoxGeometry(0.84, 0.05, 0.84);

type Props = {
  x: number; z: number; h: number; paso?: number; tono: (y: number) => string; reducir: boolean; llamar: string;
};

function Barra({ x, z, h, paso, tono, reducir, llamar }: Props) {
  const cuerpo = useRef<THREE.Mesh>(null!);
  const mat = useRef<THREE.MeshLambertMaterial>(null!);
  const tapa = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    const y = reducir ? h : THREE.MathUtils.damp(cuerpo.current.scale.y, h, 5, dt);
    cuerpo.current.scale.y = Math.max(y, 0.001);
    tapa.current.position.y = y;
    // El color sigue a la altura animada: tono y altura dicen siempre la misma tasa.
    mat.current.color.set(tono(y));
  });
  return (
    <group position={[x, 0, z]}>
      <mesh ref={cuerpo} geometry={caja} scale-y={0.001}>
        <meshLambertMaterial ref={mat} />
      </mesh>
      <group ref={tapa}>
        {paso !== undefined && (
          <>
            <mesh geometry={tapaGeo} position-y={0.025}>
              <meshBasicMaterial color={llamar} />
            </mesh>
            <Html center position={[0, 0.4, 0]} className="relieve-paso">{paso}</Html>
          </>
        )}
      </group>
    </group>
  );
}

/** 20 barras: fila = i / 5, columna = i % 5; altura y tono = tasa. */
export function Barras({ t, max, pasos, tono, reducir, llamar }: {
  t: number[]; max: number; pasos: (number | undefined)[]; tono: (y: number) => string; reducir: boolean;
  /** Color de la tapa y del número de orden: el acento del tema. */
  llamar: string;
}) {
  return t.map((v, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: el índice es el perfil (P01…P20), estable
    <Barra key={i} x={(i % 5 - 2) * PASO} z={(Math.floor(i / 5) - 1.5) * PASO}
      h={(v / max) * ALTO} paso={pasos[i]} tono={tono} reducir={reducir} llamar={llamar} />
  ));
}
