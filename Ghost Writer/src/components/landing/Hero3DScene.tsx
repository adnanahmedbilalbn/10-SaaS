"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = () => setReduced(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

function InkDroplet({ position, reduced }: { position: [number, number, number]; reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current || reduced) return;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.2;
    ref.current.scale.y = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.1;
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.12, 16, 16]} />
      <meshStandardMaterial color="#E06C4F" emissive="#C2410C" emissiveIntensity={0.3} roughness={0.2} metalness={0.6} />
    </mesh>
  );
}

function QuillShape({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
  });
  return (
    <group ref={ref} position={[1.5, 0.5, 0]} rotation={[0, 0, -0.5]}>
      <mesh position={[0, 0.6, 0]}>
        <coneGeometry args={[0.08, 0.5, 8]} />
        <meshStandardMaterial color="#F4F4F5" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 1.2, 8]} />
        <meshStandardMaterial color="#E06C4F" roughness={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.15 + i * 0.08, 0.9 + i * 0.05, 0]} rotation={[0, 0, 0.3 + i * 0.2]}>
          <planeGeometry args={[0.25, 0.08]} />
          <meshStandardMaterial color="#F4F4F5" side={THREE.DoubleSide} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function PaperPlane({ position, reduced }: { position: [number, number, number]; reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.6, 0.15);
    s.lineTo(0, 0.3);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.3;
    ref.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 0.4) * 0.3;
  });

  return (
    <mesh ref={ref} position={position} geometry={shape}>
      <meshStandardMaterial color="#F4F4F5" side={THREE.DoubleSide} roughness={0.9} transparent opacity={0.85} />
    </mesh>
  );
}

function Scene({ reduced }: { reduced: boolean }) {
  const droplets: [number, number, number][] = [
    [-1.5, 0.5, 0.3], [-0.8, -0.8, 0.5], [0.3, 1.2, -0.2], [-2, -0.3, -0.4], [0.8, -1, 0.1],
  ];

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 3, 4]} intensity={0.9} color="#E06C4F" />
      <pointLight position={[-2, -1, 3]} intensity={0.4} color="#F4F4F5" />
      {droplets.map((pos, i) => (
        <InkDroplet key={i} position={pos} reduced={reduced} />
      ))}
      <Float speed={reduced ? 0 : 1.2} rotationIntensity={reduced ? 0 : 0.2} floatIntensity={reduced ? 0 : 0.5}>
        <QuillShape reduced={reduced} />
      </Float>
      <PaperPlane position={[-1.8, 0.2, -0.5]} reduced={reduced} />
      <PaperPlane position={[0.5, -0.6, 0.8]} reduced={reduced} />
    </>
  );
}

export default function Hero3DScene() {
  const reduced = useReducedMotion();
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 42 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
      dpr={[1, 1.5]}
    >
      <Scene reduced={reduced} />
    </Canvas>
  );
}
