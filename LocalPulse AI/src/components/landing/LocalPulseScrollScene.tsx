"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float } from "@react-three/drei";
import * as THREE from "three";

const AMBER = "#FFA500";
const WARM = "#FFD700";

function useLayer(speed: number) {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const p = scroll.offset;
    ref.current.position.y = p * speed * 10;
    ref.current.position.z = -p * speed * 6;
  });
  return ref;
}

function BackWarmth() {
  const ref = useLayer(0.2);
  return (
    <group ref={ref}>
      {[[-5, 2, -8], [4, -1, -10], [0, 3, -12]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[2 + i, 24, 24]} />
          <meshBasicMaterial color={AMBER} transparent opacity={0.04} />
        </mesh>
      ))}
    </group>
  );
}

function MidNeighborhood() {
  const ref = useLayer(0.55);
  const blocks = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    x: (i % 4 - 1.5) * 1.8,
    z: Math.floor(i / 4) * 1.5 - 1,
    h: 0.3 + (i % 3) * 0.25,
  })), []);

  return (
    <group ref={ref}>
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]}>
          <boxGeometry args={[0.8, b.h, 0.8]} />
          <meshStandardMaterial color="#2A1800" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function MapPin({ position, delay }: { position: [number, number, number]; delay: number }) {
  const ref = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const scroll = useScroll();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) ref.current.position.y = position[1] + Math.sin(t + delay) * 0.1;
    if (ringRef.current) {
      const scale = 1 + ((t + delay) % 2) * 0.5;
      ringRef.current.scale.setScalar(scale);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.4 - ((t + delay) % 2) * 0.2;
    }
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.15, 0.5, 8]} />
        <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.8} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.3, 0.35, 32]} />
        <meshBasicMaterial color={AMBER} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function FrontPins() {
  const ref = useLayer(1.0);
  const pins: [number, number, number][] = [[-1.5, 0, 1], [0.5, 0, 0.5], [2, 0, 1.2], [-0.5, 0, -1]];

  return (
    <group ref={ref}>
      {pins.map((p, i) => (
        <MapPin key={i} position={p} delay={i * 0.8} />
      ))}
      <Float speed={1.5}>
        <mesh position={[0, 2, 0]}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color={WARM} emissive={AMBER} emissiveIntensity={0.9} />
        </mesh>
      </Float>
    </group>
  );
}

function ParallaxCamera() {
  const scroll = useScroll();
  useFrame((state) => {
    const p = scroll.offset;
    state.camera.position.y = -p * 8 + 1;
    state.camera.position.z = 9 - p * 3;
    state.camera.lookAt(0, -p * 8, 0);
  });
  return null;
}

export function LocalPulseScrollScene() {
  return (
    <>
      <ParallaxCamera />
      <ambientLight intensity={0.35} />
      <pointLight position={[3, 5, 5]} intensity={0.9} color={AMBER} />
      <directionalLight position={[-3, 4, 2]} intensity={0.4} color={WARM} />
      <BackWarmth />
      <MidNeighborhood />
      <FrontPins />
    </>
  );
}
