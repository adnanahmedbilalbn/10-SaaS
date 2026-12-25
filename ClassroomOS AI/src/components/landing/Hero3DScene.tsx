"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { ScrollCamera, ScrollSceneGroup } from "./Scroll3DHelpers";

interface Hero3DSceneProps {
  scrollProgress?: number;
  fullViewport?: boolean;
}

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

function WarmOrb({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);
  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const t = state.clock.elapsedTime;
    ref.current.scale.setScalar(1 + Math.sin(t * 1.2) * 0.06 + p * 0.3);
    ref.current.rotation.y = t * 0.2 + p * Math.PI;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.1, 48, 48]} />
      <meshStandardMaterial
        color="#4ADE80"
        emissive="#22C55E"
        emissiveIntensity={0.5}
        roughness={0.4}
        metalness={0.1}
      />
    </mesh>
  );
}

function FloatingBook({
  position,
  rotation,
  color,
  reduced,
  scrollProgress = 0,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  reduced: boolean;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);
  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    ref.current.rotation.y = rotation[1] + Math.sin(state.clock.elapsedTime * 0.4 + position[0]) * 0.15 + p * 0.8;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.6 + position[2]) * 0.12 + p * 1.5;
  });
  return (
    <group ref={ref} position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.9, 0.12, 0.65]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.065, 0]}>
        <boxGeometry args={[0.85, 0.02, 0.6]} />
        <meshStandardMaterial color="#FEF9C3" roughness={0.9} />
      </mesh>
    </group>
  );
}

function ChalkDust({ count, reduced, scrollProgress = 0 }: { count: number; reduced: boolean; scrollProgress?: number }) {
  const ref = useRef<THREE.Points>(null);
  const smooth = useRef(0);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    ref.current.rotation.y = state.clock.elapsedTime * 0.02 + p * Math.PI * 2;
    ref.current.position.y = p * 2 - 1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#FEF9C3" size={0.04} transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

function Scene({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const books: Array<{ pos: [number, number, number]; rot: [number, number, number]; color: string }> = [
    { pos: [-2.2, 0.8, -0.5], rot: [0.3, 0.6, 0.1], color: "#4ADE80" },
    { pos: [2.4, -0.3, 0.2], rot: [-0.2, -0.8, 0.2], color: "#22C55E" },
    { pos: [-1.5, -1.2, 0.8], rot: [0.1, 1.2, -0.1], color: "#86EFAC" },
    { pos: [1.8, 1.4, -0.3], rot: [-0.4, 0.3, 0.3], color: "#FEF9C3" },
    { pos: [0.5, -0.8, -1], rot: [0.2, -0.5, 0.1], color: "#4ADE80" },
  ];

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 4, 4]} intensity={1.2} color="#4ADE80" />
      <pointLight position={[-3, -2, 2]} intensity={0.5} color="#FEF9C3" />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.6} scaleIntensity={0.2}>
        <ChalkDust count={reduced ? 40 : 120} reduced={reduced} scrollProgress={scrollProgress} />
        {books.map((b, i) => (
          <FloatingBook key={i} position={b.pos} rotation={b.rot} color={b.color} reduced={reduced} scrollProgress={scrollProgress} />
        ))}
        <Float speed={reduced ? 0 : 1.5} rotationIntensity={reduced ? 0 : 0.3} floatIntensity={reduced ? 0 : 0.8}>
          <WarmOrb reduced={reduced} scrollProgress={scrollProgress} />
        </Float>
      </ScrollSceneGroup>
    </>
  );
}

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  const reduced = useReducedMotion();
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
      dpr={[1, 1.5]}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="rise" />
      <Scene reduced={reduced} scrollProgress={scrollProgress} />
    </Canvas>
  );
}
