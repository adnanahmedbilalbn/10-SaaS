"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float } from "@react-three/drei";
import * as THREE from "three";

const PURPLE = "#7C3AED";
const PINK = "#EC4899";

function useAct(index: number, pages: number) {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const t = scroll.range(index / pages, 1.2 / pages);
    const fade = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
    ref.current.visible = fade > 0.02;
    ref.current.scale.setScalar(0.4 + fade * 0.6);
  });
  return ref;
}

function ActAurora() {
  const ref = useAct(0, 5);
  const particles = useMemo(() => {
    const pos = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, []);

  return (
    <group ref={ref}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={200} array={particles} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.06} color={PURPLE} transparent opacity={0.6} sizeAttenuation />
      </points>
    </group>
  );
}

function ActSlides() {
  const ref = useAct(1, 5);
  return (
    <group ref={ref}>
      {[-1.5, 0, 1.5].map((x, i) => (
        <Float key={i} speed={1.5} floatIntensity={0.6}>
          <mesh position={[x, i * 0.3, -i * 0.4]} rotation={[0, (i - 1) * 0.25, 0]}>
            <boxGeometry args={[1.4, 0.9, 0.03]} />
            <meshStandardMaterial color="#1A1A1A" emissive={PURPLE} emissiveIntensity={0.15} metalness={0.5} roughness={0.3} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function ActInvestors() {
  const ref = useAct(2, 5);
  return (
    <group ref={ref}>
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 2.5, Math.sin(angle) * 1.5, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color={i % 3 === 0 ? PINK : PURPLE} emissive={PURPLE} emissiveIntensity={0.6} />
          </mesh>
        );
      })}
      <mesh>
        <sphereGeometry args={[0.5, 24, 24]} />
        <meshStandardMaterial color={PURPLE} emissive={PURPLE} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function ActOutreach() {
  const ref = useAct(3, 5);
  return (
    <group ref={ref}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[(i - 4) * 0.6, Math.sin(i) * 0.5, 0]} rotation={[0, 0, (i - 4) * 0.1]}>
          <planeGeometry args={[0.5, 0.35]} />
          <meshStandardMaterial color="#F9FAFB" side={THREE.DoubleSide} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function ActClose() {
  const ref = useAct(4, 5);
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z = state.clock.elapsedTime * 0.2;
  });
  return (
    <group ref={ref}>
      <mesh ref={ringRef}>
        <torusGeometry args={[2, 0.03, 8, 64]} />
        <meshStandardMaterial color={PURPLE} emissive={PINK} emissiveIntensity={0.5} />
      </mesh>
      <Float speed={1.2}>
        <mesh>
          <octahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial color={PURPLE} emissive={PURPLE} emissiveIntensity={0.9} wireframe />
        </mesh>
      </Float>
    </group>
  );
}

function CinematicCamera() {
  const scroll = useScroll();
  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.z = 8 - p * 4;
    cam.position.y = p * 2 - 0.5;
    cam.position.x = Math.sin(p * Math.PI * 2) * 1.5;
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export function PitchOSScrollScene() {
  return (
    <>
      <CinematicCamera />
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 5, 5]} intensity={1.2} color={PURPLE} />
      <pointLight position={[-5, 0, 3]} intensity={0.5} color={PINK} />
      <ActAurora />
      <ActSlides />
      <ActInvestors />
      <ActOutreach />
      <ActClose />
    </>
  );
}
