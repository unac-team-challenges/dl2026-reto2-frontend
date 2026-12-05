import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { fmt, pct } from "@/lib/formato";
import type { Paleta } from "./paleta";
import {
  ALTO, ANCHO, alturaEscalonada, alturaTorre, apagada, FONDO, indiceMax, MARGEN, PASO, PISO, posicion, pulso,
  retardoTorre,
} from "./terreno";

type Props = {
  /** Tasas más baja y más alta de todos los meses: el piso y el techo de la escala (sin piso en 0, las torres
   * serían casi iguales). */
  t: number[]; lo: number; max: number; pasos: (number | undefined)[]; paleta: Paleta; reducir: boolean;
  /** Tasa del corte del plan: lo que queda por encima es a quién llamar. Sin corte, no hay plano ni turnos. */
  corte?: number;
  /** Nombre (P01…P20) y clientes de cada perfil, para la etiqueta de la torre. */
  nombres: string[]; clientes: number[];
};

const LADO = 0.64 * PASO;
const HX = ANCHO / 2 + MARGEN, HZ = FONDO / 2 + MARGEN, GROSOR = 0.035; // marco del corte
const BLANCO = new THREE.Color(1, 1, 1), NEGRO = new THREE.Color(0, 0, 0);
const PASO_DT = 0.1; // un cuadro nunca cuenta más de esto: tras una pausa (pestaña oculta) la entrada no se salta
const aColor = (c: THREE.Color, rgb: number[]) => c.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);

/** Mancha suave y redonda (blanco que se desvanece hacia el borde): se tiñe con el color de la sombra. Sin red. */
function manchaSuave() {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 64;
  const g = lienzo.getContext("2d");
  if (!g) return null;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(lienzo);
}

/** Una torre por perfil (altura y tono = tasa), plano de corte del plan y turno de llamada sobre cada torre llamada. */
export function Relieve({ t, lo, max, pasos, paleta, reducir, corte, nombres, clientes }: Props) {
  const gl = useThree((s) => s.gl);
  // drei Html cambia de contenedor cuando se conectan los eventos y a veces pierde el contenido: se remonta entonces
  const conectado = !!useThree((s) => s.events.connected);
  // La etiqueta del corte sale del vértice derecho del marco: hacia afuera si cabe y, en un lienzo angosto, hacia adentro
  const angosto = useThree((s) => s.size.width < 900);
  const [sobre, setSobre] = useState<number | null>(null);
  const [elegido, setElegido] = useState<number | null>(null);
  const hayPlan = corte !== undefined;
  const llamado = t.map((_, i) => hayPlan && pasos[i] !== undefined);
  const meta = t.map((v) => alturaTorre(v, lo, max));
  const hCorte = hayPlan ? alturaTorre(corte, lo, max) : -1;
  const top = indiceMax(t);

  const caja = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);
  const aro = useMemo(() => new THREE.RingGeometry(0.62, 0.72, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), []);
  const lamina = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const mancha = useMemo(manchaSuave, []);
  useEffect(() => () => mancha?.dispose(), [mancha]);
  const c = useMemo(() => ({ baja: new THREE.Color(), alta: new THREE.Color(), llamar: new THREE.Color(), cuerpo: new THREE.Color(), tapa: new THREE.Color(), suelo: new THREE.Color(), sombra: new THREE.Color() }), []);

  const actual = useRef(new Float32Array(t.length)); // alturas animadas; empiezan planas y suben en onda al abrir
  const previo = useRef(new Float64Array(t.length).fill(Number.NaN)); // metas del cuadro anterior: si cambian, la onda vuelve a empezar
  const reloj = useRef(0); // segundos desde que cambiaron las metas
  const tinte = useRef(new Float32Array(t.length)); // 0 → 1: cuánto del acento lleva cada torre
  const atenuacion = useRef(new Float32Array(t.length)); // 0 → 1: cuánto se apaga cada torre cuando otra está activa
  const torres = useRef<(THREE.Mesh | null)[]>([]);
  const tapas = useRef<(THREE.Mesh | null)[]>([]);
  const baldosas = useRef<(THREE.Mesh | null)[]>([]);
  const sombras = useRef<(THREE.Mesh | null)[]>([]);
  const pines = useRef<(THREE.Group | null)[]>([]);
  const plano = useRef<THREE.Group>(null!);
  const etiqueta = useRef<THREE.Group>(null!);
  const vez = useRef(false);

  const activo = sobre ?? elegido;
  // El cursor de mano avisa que las torres se pueden tocar
  useEffect(() => { gl.domElement.style.cursor = sobre === null ? "" : "pointer"; return () => { gl.domElement.style.cursor = ""; }; }, [gl, sobre]);

  useFrame((estado, delta) => {
    const dt = Math.min(delta, PASO_DT);
    const h = actual.current, k = tinte.current, a = atenuacion.current;
    // Si cambió el mes (o es el primer cuadro), la onda de subida arranca de nuevo desde la fila de adelante
    const cambio = meta.some((m, i) => m !== previo.current[i]);
    if (cambio) { reloj.current = 0; meta.forEach((m, i) => { previo.current[i] = m; }); } else reloj.current += dt;
    const respira = !reducir && vez.current;
    aColor(c.baja, paleta.baja); aColor(c.alta, paleta.alta); c.llamar.set(paleta.llamar); c.suelo.set(paleta.suelo);
    c.sombra.set(paleta.suelo).lerp(NEGRO, 0.75);
    for (let i = 0; i < h.length; i++) {
      const y = reducir ? meta[i] : alturaEscalonada(h[i], meta[i], dt, reloj.current, retardoTorre(i));
      const q = reducir || !vez.current ? (llamado[i] ? 1 : 0) : THREE.MathUtils.damp(k[i], llamado[i] ? 1 : 0, 6, dt);
      const e = reducir || !vez.current ? (apagada(i, activo) ? 1 : 0) : THREE.MathUtils.damp(a[i], apagada(i, activo) ? 1 : 0, 10, dt);
      h[i] = y; k[i] = q; a[i] = e;
      // Brillo muy leve de las torres llamadas, que recorre el orden de los turnos (1 → 6); sin él con movimiento reducido
      const brillo = respira && llamado[i] ? q * pulso(estado.clock.elapsedTime, pasos[i] ?? 0) : 0;
      c.cuerpo.copy(c.baja).lerp(c.alta, THREE.MathUtils.clamp((y - PISO) / (ALTO - PISO), 0, 1)).lerp(c.llamar, 0.9 * q)
        .lerp(BLANCO, 0.07 * brillo).lerp(c.suelo, 0.72 * e);
      c.tapa.copy(c.cuerpo).lerp(BLANCO, 0.22 + 0.2 * brillo);
      const torre = torres.current[i], tapa = tapas.current[i], baldosa = baldosas.current[i], sombra = sombras.current[i];
      if (torre) { torre.scale.y = y; (torre.material as THREE.MeshLambertMaterial).color.copy(c.cuerpo); }
      if (tapa) { tapa.position.y = y; (tapa.material as THREE.MeshLambertMaterial).color.copy(c.tapa); }
      if (baldosa) (baldosa.material as THREE.MeshLambertMaterial).color.copy(c.suelo).lerp(c.llamar, 0.18 * q);
      if (sombra) {
        // Sombra de contacto: crece y se corre un poco hacia atrás con la altura, como si la luz viniera de adelante
        const s = LADO * (1.45 + 0.09 * y);
        sombra.scale.set(s, 1, s);
        sombra.position.set(-0.035 * y, 0.056, -0.035 * y);
        (sombra.material as THREE.MeshBasicMaterial).color.copy(c.sombra);
      }
      pines.current[i]?.position.setY(y + 0.4);
    }
    if (plano.current) {
      plano.current.visible = hCorte >= 0;
      plano.current.position.y = reducir || !vez.current ? hCorte : THREE.MathUtils.damp(plano.current.position.y, hCorte, 6, dt);
    }
    if (etiqueta.current && activo !== null) etiqueta.current.position.y = h[activo] + 0.95;
    vez.current = true;
  });

  const tocar = (i: number) => ({
    onPointerOver: (e: { stopPropagation: () => void }) => { e.stopPropagation(); setSobre(i); },
    onPointerOut: () => setSobre((s) => (s === i ? null : s)),
    // Arrastrar para girar no cuenta como tocar
    onClick: (e: { stopPropagation: () => void; delta: number }) => {
      e.stopPropagation();
      if (e.delta <= 4) setElegido((s) => (s === i ? null : i));
    },
  });

  // Lo que dice la etiqueta de la torre: perfil, tasa, (máx.), turno o «fuera del plan», clientes
  const textoTip = (i: number) => [
    nombres[i], pct(t[i], 1), i === top ? "máx." : null,
    hayPlan ? (llamado[i] ? `turno ${pasos[i]}` : "fuera del plan") : null, `${fmt(clientes[i])} clientes`,
  ].filter(Boolean).join(" · ");

  return (
    <group>
      {t.map((_, i) => {
        const [x, z] = posicion(i);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: el índice es el perfil (P01…P20), estable
          <group key={i} position={[x, 0, z]}>
            <mesh ref={(m) => { baldosas.current[i] = m; }} position={[0, 0.025, 0]} {...tocar(i)}>
              <boxGeometry args={[PASO - 0.1, 0.05, PASO - 0.1]} />
              <meshLambertMaterial />
            </mesh>
            <mesh ref={(m) => { sombras.current[i] = m; }} geometry={lamina} position={[0, 0.056, 0]} renderOrder={1}>
              <meshBasicMaterial map={mancha} transparent opacity={0.5} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh ref={(m) => { torres.current[i] = m; }} geometry={caja} position={[0, 0.05, 0]} scale={[LADO, 0.001, LADO]} {...tocar(i)}>
              <meshLambertMaterial />
            </mesh>
            <mesh ref={(m) => { tapas.current[i] = m; }} geometry={caja} position={[0, 0.05, 0]} scale={[LADO + 0.06, 0.045, LADO + 0.06]}>
              <meshLambertMaterial />
            </mesh>
            {(llamado[i] || i === top) && (
              <group ref={(g) => { pines.current[i] = g; }}>
                {llamado[i] && (
                  <Html key={`p${conectado}`} center
                    className={`relieve-paso${apagada(i, activo) ? " apagado" : ""}`}
                    style={{ "--entra": `${retardoTorre(i) + 0.35}s` } as CSSProperties}>
                    {pasos[i]}
                  </Html>
                )}
                {i === top && activo !== i && (
                  // Nace sobre la torre y se extiende a la derecha (a la izquierda queda la regla); con turno, va por encima de él
                  <Html key={`m${conectado}`} className={`relieve-max${apagada(i, activo) ? " apagado" : ""}`}
                    style={{ transform: `translate3d(-14px, calc(-50% - ${llamado[i] ? 28 : 8}px), 0)` }}>
                    {`Máx. ${pct(t[i], 1)}`}
                  </Html>
                )}
              </group>
            )}
            {(elegido === i || sobre === i) && (
              <mesh geometry={aro} position={[0, 0.06, 0]} scale={[PASO * 0.82, 1, PASO * 0.82]}>
                <meshBasicMaterial color={paleta.eje} transparent opacity={elegido === i ? 1 : 0.5} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* El corte del plan: un marco fino al nivel de la tasa de corte (sin vidrio encima de las torres) y su etiqueta. */}
      <group ref={plano} visible={false}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[ANCHO + 2 * MARGEN, FONDO + 2 * MARGEN]} />
          <meshBasicMaterial color={paleta.llamar} transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {[-1, 1].map((k) => (
          <mesh key={`x${k}`} position={[0, 0, k * HZ]}>
            <boxGeometry args={[2 * HX, GROSOR, GROSOR]} />
            <meshBasicMaterial color={paleta.llamar} />
          </mesh>
        ))}
        {[-1, 1].map((k) => (
          <mesh key={`z${k}`} position={[k * HX, 0, 0]}>
            <boxGeometry args={[GROSOR, GROSOR, 2 * HZ]} />
            <meshBasicMaterial color={paleta.llamar} />
          </mesh>
        ))}
        {hayPlan && (
          <Html key={String(conectado)} position={[HX, 0, -HZ]} className="relieve-corte" style={{ transform: angosto ? "translate3d(calc(-100% - 8px), -50%, 0)" : "translate3d(8px, -50%, 0)" }}>
            {`Corte del plan · ${pct(corte, 1)}`}
          </Html>
        )}
      </group>
      {activo !== null && (
        <group ref={etiqueta} position={[posicion(activo)[0], meta[activo] + 0.95, posicion(activo)[1]]}>
          <Html key={String(conectado)} center className="relieve-tip">
            {textoTip(activo)}
          </Html>
        </group>
      )}
    </group>
  );
}
