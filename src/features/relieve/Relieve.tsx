import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Paleta } from "./paleta";
import { ALTO, ANCHO, altura, COLS, FONDO, LADERA, PASO, PISO, SEG_X, SEG_Z, suave } from "./terreno";

type Props = {
  /** Tasas más baja y más alta de todos los meses: el piso y el techo de la escala (sin piso en 0, el relieve
   * sería un bloque con la cima casi plana). */
  t: number[]; lo: number; max: number; pasos: (number | undefined)[]; paleta: Paleta; reducir: boolean;
  /** Tasa del corte del plan: lo que queda por encima es a quién llamar. Sin corte, no hay plano. */
  corte?: number;
};

/** Relieve continuo de la matriz (altura y tono = tasa), plano de corte del plan y turno de llamada en cada cima. */
export function Relieve({ t, lo, max, pasos, paleta, reducir, corte }: Props) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(ANCHO + 2 * LADERA, FONDO + 2 * LADERA, SEG_X, SEG_Z).rotateX(-Math.PI / 2);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    return g;
  }, []);
  const actual = useRef(new Float32Array(t.length)); // alturas animadas; empiezan planas y crecen al abrir
  const plano = useRef<THREE.Mesh>(null!);
  const pines = useRef<(THREE.Group | null)[]>([]);
  const color = useMemo(() => ({ baja: new THREE.Color(), alta: new THREE.Color(), llamar: new THREE.Color(), c: new THREE.Color() }), []);
  const y = (v: number) => PISO + ((v - lo) / (max - lo || 1)) * (ALTO - PISO);
  const meta = t.map(y);
  // drei Html cambia de contenedor cuando se conectan los eventos y a veces pierde el contenido: se remonta entonces
  const conectado = !!useThree((s) => s.events.connected);
  const hCorte = corte === undefined ? -1 : y(corte);

  useFrame((_, dt) => {
    const h = actual.current;
    // Primera vez o tema nuevo: se repinta aunque las alturas no cambien
    let cambio = !geo.userData.listo || geo.userData.paleta !== paleta;
    for (let i = 0; i < h.length; i++) {
      const y = reducir ? meta[i] : THREE.MathUtils.damp(h[i], meta[i], 4, dt);
      if (Math.abs(y - h[i]) > 1e-4) cambio = true;
      h[i] = y;
      pines.current[i]?.position.setY(y + 0.45);
    }
    if (plano.current) {
      plano.current.visible = hCorte >= 0;
      plano.current.position.y = reducir || !geo.userData.listo ? hCorte : THREE.MathUtils.damp(plano.current.position.y, hCorte, 6, dt);
    }
    if (!cambio && geo.userData.corte === plano.current?.position.y) return;
    geo.userData.listo = true;
    geo.userData.paleta = paleta;
    geo.userData.corte = plano.current?.position.y;
    const pos = geo.attributes.position, col = geo.attributes.color, yc = plano.current?.position.y ?? -1;
    const { baja, alta, llamar, c } = color;
    baja.setRGB(paleta.baja[0] / 255, paleta.baja[1] / 255, paleta.baja[2] / 255, THREE.SRGBColorSpace);
    alta.setRGB(paleta.alta[0] / 255, paleta.alta[1] / 255, paleta.alta[2] / 255, THREE.SRGBColorSpace);
    llamar.set(paleta.llamar);
    for (let k = 0; k < pos.count; k++) {
      const y = altura(h, pos.getX(k), pos.getZ(k));
      pos.setY(k, y);
      c.copy(baja).lerp(alta, Math.min(1, y / ALTO));
      // Lo que asoma sobre el plano toma el acento: es la parte de la cartera que el plan llama
      if (yc >= 0) c.lerp(llamar, 0.85 * suave(Math.min(Math.max((y - yc) / 0.08 + 0.5, 0), 1)));
      col.setXYZ(k, c.r, c.g, c.b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group>
      <mesh geometry={geo}>
        <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={plano} rotation-x={-Math.PI / 2} visible={false}>
        <planeGeometry args={[ANCHO + 2 * LADERA, FONDO + 2 * LADERA]} />
        <meshBasicMaterial color={paleta.llamar} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {pasos.map((paso, i) => paso !== undefined && (
        // biome-ignore lint/suspicious/noArrayIndexKey: el índice es el perfil (P01…P20), estable
        <group key={i} ref={(g) => { pines.current[i] = g; }} position={[(i % COLS - 2) * PASO, 0, (Math.floor(i / COLS) - 1.5) * PASO]}>
          <Html key={String(conectado)} center className="relieve-paso">{paso}</Html>
        </group>
      ))}
    </group>
  );
}
