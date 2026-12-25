"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float } from "@react-three/drei";
import * as THREE from "three";

const CORAL = "#E06C4F";
const INK = "#16161A";

function useAct(index: number, pages: number) {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const t = scroll.range(index / pages, 1.2 / pages);
    const fade = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
    ref.current.visible = fade > 0.02;
    ref.current.scale.setScalar(0.5 + fade * 0.5);
    const mat = ref.current.children;
    ref.current.rotation.y = (1 - fade) * 0.5;
  });
  return ref;
}

function ActInk() {
  const ref = useAct(0, 5);
  const drops = useMemo(() => Array.from({ length: 30 }, () => ({
    p: [(Math.random() - 0.5) * 6, Math.random() * 4, (Math.random() - 0.5) * 3] as [number, number, number],
    s: 0.04 + Math.random() * 0.08,
  })), []);

  return (
    <group ref={ref}>
      {drops.map((d, i) => (
        <mesh key={i} position={d.p}>
          <sphereGeometry args={[d.s, 8, 8]} />
          <meshStandardMaterial color={CORAL} emissive={CORAL} emissiveIntensity={0.5} transparent opacity={0.7} />
        </mesh>
      ))}
      <Float speed={2}>
        <mesh position={[0, 0, 0]} rotation={[0, 0, -0.3]}>
          <coneGeometry args={[0.08, 1.2, 8]} />
          <meshStandardMaterial color={INK} metalness={0.8} roughness={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

function ActVoice() {
  const ref = useAct(1, 5);
  const waveRef = useRef<THREE.Points>(null);
  const count = 80;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (i / count) * 8 - 4;
      pos[i * 3 + 1] = Math.sin(i * 0.4) * 0.5;
      pos[i * 3 + 2] = 0;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!waveRef.current) return;
    const arr = waveRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = Math.sin(i * 0.4 + state.clock.elapsedTime * 3) * (0.3 + (i % 5) * 0.1);
    }
    waveRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={ref}>
      <points ref={waveRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.08} color={CORAL} transparent opacity={0.8} sizeAttenuation />
      </points>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshStandardMaterial color="#2A2A32" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

function ActDraft() {
  const ref = useAct(2, 5);
  return (
    <group ref={ref}>
      {[-1.2, 0, 1.2].map((x, i) => (
        <Float key={i} speed={1.2} floatIntensity={0.5}>
          <mesh position={[x, i * 0.2, -i * 0.3]} rotation={[0, (i - 1) * 0.15, 0]}>
            <boxGeometry args={[1, 1.4, 0.02]} />
            <meshStandardMaterial color="#F4F4F5" roughness={0.9} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function ActPublish() {
  const ref = useAct(3, 5);
  const planes = useMemo(() => Array.from({ length: 5 }, (_, i) => ({
    x: -2 + i * 1,
    y: i * 0.5,
    rot: (i - 2) * 0.3,
  })), []);

  return (
    <group ref={ref}>
      {planes.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, 0]} rotation={[0.2, p.rot, 0.1]}>
          <planeGeometry args={[0.8, 0.5]} />
          <meshStandardMaterial color="#F4F4F5" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function ActSignature() {
  const ref = useAct(4, 5);
  return (
    <group ref={ref}>
      <Float speed={1}>
        <mesh>
          <torusGeometry args={[1.5, 0.02, 8, 64]} />
          <meshStandardMaterial color={CORAL} emissive={CORAL} emissiveIntensity={0.5} />
        </mesh>
      </Float>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.4, 24, 24]} />
        <meshStandardMaterial color={CORAL} emissive={CORAL} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function CinematicCamera() {
  const scroll = useScroll();
  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.z = 6 - p * 2;
    cam.position.y = Math.sin(p * Math.PI) * 0.6;
    cam.position.x = Math.cos(p * Math.PI * 0.5) * 0.8;
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export function GhostWriterScrollScene() {
  return (
    <>
      <CinematicCamera />
      <ambientLight intensity={0.25} />
      <pointLight position={[3, 4, 5]} intensity={0.9} color={CORAL} />
      <pointLight position={[-4, 2, 3]} intensity={0.3} color="#FFF" />
      <ActInk />
      <ActVoice />
      <ActDraft />
      <ActPublish />
      <ActSignature />
    </>
  );
}
