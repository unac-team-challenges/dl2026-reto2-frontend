import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import type { ComponentProps } from "react";
import { useEffect } from "react";
import { Vector3 } from "three";
import { Ejes } from "./Ejes";
import type { Paleta } from "./paleta";
import { Relieve } from "./Relieve";
import "./relieve.css";

const OBJETIVO = new Vector3(0.3, 0.9, 0.2), CAMARA = new Vector3(5.5, 5.2, 7.6);

/** Lienzo angosto (móvil vertical): aleja la cámara en proporción, para que entre toda la matriz. */
function Encuadre() {
  const { camera, size } = useThree();
  useEffect(() => {
    const k = Math.max(1, 1.5 / (size.width / size.height));
    camera.position.copy(CAMARA).sub(OBJETIVO).multiplyScalar(k).add(OBJETIVO);
  }, [camera, size.width, size.height]);
  return null;
}

type Props = ComponentProps<typeof Relieve> & {
  filas: string[]; columnas: string[]; onLento: () => void; paleta: Paleta;
  /** Oculta, la escena no dibuja: cero GPU mientras se ve otra pestaña. */
  activo: boolean;
};

/** Lienzo WebGL: luz plana sin sombras, relieve, ejes y cámara con límites. */
export default function Escena({ filas, columnas, onLento, activo, paleta, ...relieve }: Props) {
  return (
    <Canvas camera={{ position: [5.5, 5.2, 7.6], fov: 38 }} dpr={[1, 2]} frameloop={activo ? "always" : "never"}>
      {/* 8 muestras de 250 ms: si más de 6 bajan de 30 FPS (~2 s), se apaga. 30 y no 50: pantallas de 48 Hz o el ahorro de batería no deben apagarlo en la demo. */}
      <PerformanceMonitor ms={250} iterations={8} threshold={0.75} bounds={() => [30, Infinity]}
        onDecline={onLento} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} />
      <Relieve {...relieve} paleta={paleta} />
      <Ejes filas={filas} columnas={columnas} max={relieve.max} paleta={paleta} />
      <Encuadre />
      <OrbitControls target={OBJETIVO} enablePan={false} minDistance={6} maxDistance={22}
        minPolarAngle={0.15} maxPolarAngle={Math.PI / 2.15} />
    </Canvas>
  );
}
