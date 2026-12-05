import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { ComponentProps } from "react";
import { Barras } from "./Barras";
import { Ejes } from "./Ejes";

type Props = ComponentProps<typeof Barras> & {
  filas: string[]; columnas: string[]; onLento: () => void;
  /** Oculta, la escena no dibuja: cero GPU mientras se ve otra pestaña. */
  activo: boolean;
};

/** Lienzo WebGL: luz plana sin sombras, barras, ejes y cámara con límites. */
export default function Escena({ filas, columnas, onLento, activo, ...barras }: Props) {
  return (
    <Canvas camera={{ position: [5.5, 5.2, 7.6], fov: 38 }} dpr={[1, 2]} frameloop={activo ? "always" : "never"}>
      {/* 8 muestras de 250 ms: si más de 6 bajan de 30 FPS (~2 s), se apaga. 30 y no 50: pantallas de 48 Hz o el ahorro de batería no deben apagarlo en la demo. */}
      <PerformanceMonitor ms={250} iterations={8} threshold={0.75} bounds={() => [30, Infinity]}
        onDecline={onLento} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} />
      <Barras {...barras} />
      <Ejes filas={filas} columnas={columnas} max={barras.max} />
      <OrbitControls target={[0.3, 0.9, 0.2]} enablePan={false} minDistance={6} maxDistance={18}
        minPolarAngle={0.15} maxPolarAngle={Math.PI / 2.15} />
    </Canvas>
  );
}
