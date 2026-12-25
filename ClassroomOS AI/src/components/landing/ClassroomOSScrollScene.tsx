"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float } from "@react-three/drei";
import * as THREE from "three";

function useParallax(speed: number) {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame(() => {
    if (!ref.current) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scroll.offset, 0.06);
    const p = smooth.current;
    ref.current.position.y = p * speed * 12;
    ref.current.position.z = -p * speed * 8;
  });

  return ref;
}

/** BACK LAYER — slow chalk dust & soft orbs */
function BackLayer() {
  const ref = useParallax(0.25);
  const count = 180;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 2] = -8 - Math.random() * 12;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.02;
  });

  return (
    <group ref={ref}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.08} color="#FEF9C3" transparent opacity={0.35} sizeAttenuation />
      </points>
      {[[-4, 2, -10], [5, -1, -12], [0, 4, -14]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[1.2 + i * 0.4, 24, 24]} />
          <meshBasicMaterial color="#4ADE80" transparent opacity={0.04} />
        </mesh>
      ))}
    </group>
  );
}

/** MID LAYER — floating books at medium speed */
function FloatingBook({
  position,
  rotation,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
}) {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const p = scroll.offset;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 0.8 + position[0]) * 0.2 + p * 6;
    ref.current.position.z = position[2] - p * 4;
    ref.current.rotation.y = rotation[1] + t * 0.15;
  });

  return (
    <group ref={ref} position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.9, 1.2, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[0.7, 0.9]} />
        <meshBasicMaterial color="#FEF9C3" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

function MidLayer() {
  const ref = useParallax(0.55);
  const books = useMemo(
    () => [
      { pos: [-3, 1, -3] as [number, number, number], rot: [0.2, 0.5, 0.1] as [number, number, number], color: "#22C55E" },
      { pos: [2.5, 0, -4] as [number, number, number], rot: [-0.1, -0.4, 0.2] as [number, number, number], color: "#4ADE80" },
      { pos: [-1, -2, -2] as [number, number, number], rot: [0.3, 0.8, -0.1] as [number, number, number], color: "#142B1C" },
      { pos: [4, 2, -5] as [number, number, number], rot: [0.1, -0.6, 0.15] as [number, number, number], color: "#1E3A26" },
      { pos: [0, 3, -3.5] as [number, number, number], rot: [-0.2, 0.2, 0.05] as [number, number, number], color: "#22C55E" },
    ],
    []
  );

  return (
    <group ref={ref}>
      {books.map((b, i) => (
        <FloatingBook key={i} position={b.pos} rotation={b.rot} color={b.color} />
      ))}
    </group>
  );
}

/** FRONT LAYER — fast clay orbs & warm learning core */
function WarmCore() {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const p = scroll.offset;
    const t = state.clock.elapsedTime;
    ref.current.position.y = -p * 14 + 1;
    ref.current.position.z = 2 - p * 6;
    ref.current.rotation.y = t * 0.25;
    const hero = scroll.range(0, 1 / 4);
    ref.current.scale.setScalar(0.8 + hero * 0.4);
  });

  return (
    <group ref={ref}>
      <Float speed={1.8} floatIntensity={0.6}>
        <mesh>
          <sphereGeometry args={[1.1, 32, 32]} />
          <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={0.5} roughness={0.3} metalness={0.1} />
        </mesh>
      </Float>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1.6, 32, 32]} />
        <meshBasicMaterial color="#4ADE80" transparent opacity={0.08} />
      </mesh>
    </group>
  );
}

function FrontLayer() {
  const ref = useParallax(1.0);

  return (
    <group ref={ref}>
      <WarmCore />
      {[[-2.5, -1, 3], [3, 1.5, 2.5], [-1, 2.5, 3.5]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <icosahedronGeometry args={[0.25 + i * 0.08, 0]} />
          <meshStandardMaterial color="#FEF9C3" emissive="#4ADE80" emissiveIntensity={0.2} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function ParallaxCamera() {
  const scroll = useScroll();

  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.y = -p * 10;
    cam.position.z = 8 - p * 3;
    cam.position.x = Math.sin(p * Math.PI) * 0.8;
    cam.lookAt(0, -p * 10, 0);
  });

  return null;
}

export function ClassroomOSScrollScene() {
  return (
    <>
      <ParallaxCamera />
      <ambientLight intensity={0.35} />
      <pointLight position={[3, 5, 5]} intensity={0.9} color="#4ADE80" />
      <pointLight position={[-4, 2, 3]} intensity={0.4} color="#FEF9C3" />
      <BackLayer />
      <MidLayer />
      <FrontLayer />
    </>
  );
}
