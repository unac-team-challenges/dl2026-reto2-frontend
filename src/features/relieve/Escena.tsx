import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ComponentProps, RefObject } from "react";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { Ejes } from "./Ejes";
import type { Paleta } from "./paleta";
import { Relieve } from "./Relieve";
import { vaiven } from "./terreno";
import "./relieve.css";

const OBJETIVO = new Vector3(0.3, 0.9, 0.2), CAMARA = new Vector3(5.5, 5.2, 7.6), VERTICAL = new Vector3(0, 1, 0);

/** Lienzo angosto (móvil vertical): aleja la cámara en proporción, para que entre toda la matriz. */
function Encuadre() {
  const { camera, size } = useThree();
  useEffect(() => {
    const k = Math.max(1, 1.5 / (size.width / size.height));
    camera.position.copy(CAMARA).sub(OBJETIVO).multiplyScalar(k).add(OBJETIVO);
  }, [camera, size.width, size.height]);
  return null;
}

/**
 * Giro lento de la cámara, de ida y vuelta unos grados alrededor del encuadre inicial (un giro completo dejaría los
 * ejes del otro lado). Se detiene mientras el mouse o el dedo están sobre el lienzo y para siempre al tocar los controles.
 */
function Vaiven({ detenido }: { detenido: RefObject<boolean> }) {
  const { camera, gl } = useThree();
  const encima = useRef(false);
  const reloj = useRef(0), angulo = useRef(0);
  useEffect(() => {
    const el = gl.domElement;
    const entra = () => { encima.current = true; }, sale = () => { encima.current = false; };
    el.addEventListener("pointerenter", entra);
    el.addEventListener("pointerleave", sale);
    return () => { el.removeEventListener("pointerenter", entra); el.removeEventListener("pointerleave", sale); };
  }, [gl]);
  // Antes de OrbitControls (prioridad -1): él ya recoge la posición nueva y vuelve a apuntar al objetivo
  useFrame((_, delta) => {
    if (detenido.current || encima.current) return;
    reloj.current += Math.min(delta, 0.1);
    const nuevo = vaiven(reloj.current);
    camera.position.sub(OBJETIVO).applyAxisAngle(VERTICAL, nuevo - angulo.current).add(OBJETIVO);
    angulo.current = nuevo;
  }, -2);
  return null;
}

type Props = ComponentProps<typeof Relieve> & {
  filas: string[]; columnas: string[]; onLento: () => void; paleta: Paleta;
  /** Oculta, la escena no dibuja: cero GPU mientras se ve otra pestaña. */
  activo: boolean;
};

/** Lienzo WebGL: luz plana, relieve con sombras de contacto, ejes y cámara con límites. */
export default function Escena({ filas, columnas, onLento, activo, paleta, ...relieve }: Props) {
  // Con movimiento reducido la cámara no se mueve sola; al tocar los controles, tampoco
  const detenido = useRef(relieve.reducir);
  return (
    <Canvas camera={{ position: [5.5, 5.2, 7.6], fov: 38 }} dpr={[1, 2]} frameloop={activo ? "always" : "never"}>
      {/* 8 muestras de 250 ms: si más de 6 bajan de 30 FPS (~2 s), se apaga. 30 y no 50: pantallas de 48 Hz o el ahorro de batería no deben apagarlo en la demo. */}
      <PerformanceMonitor ms={250} iterations={8} threshold={0.75} bounds={() => [30, Infinity]}
        onDecline={onLento} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} />
      <Relieve {...relieve} paleta={paleta} />
      <Ejes filas={filas} columnas={columnas} lo={relieve.lo} max={relieve.max} paleta={paleta} />
      <Encuadre />
      <Vaiven detenido={detenido} />
      <OrbitControls target={OBJETIVO} enablePan={false} minDistance={6} maxDistance={22}
        minPolarAngle={0.15} maxPolarAngle={Math.PI / 2.15} onStart={() => { detenido.current = true; }} />
    </Canvas>
  );
}
