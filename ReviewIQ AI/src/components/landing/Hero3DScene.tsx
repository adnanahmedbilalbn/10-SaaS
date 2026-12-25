"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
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

type BubbleData = {
  position: [number, number, number];
  scale: number;
  positive: boolean;
  phase: number;
};

function generateBubbles(count: number): BubbleData[] {
  const bubbles: BubbleData[] = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 1.8 + Math.random() * 2.2;
    bubbles.push({
      position: [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 0.6,
        r * Math.cos(phi),
      ],
      scale: 0.06 + Math.random() * 0.14,
      positive: Math.random() > 0.38,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return bubbles;
}

function SentimentBubble({
  position,
  scale,
  positive,
  phase,
  reduced,
  scrollProgress = 0,
}: BubbleData & { reduced: boolean; scrollProgress?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);
  const color = positive ? "#4ECDC4" : "#FF6B6B";

  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 0.8 + phase) * 0.15 + p * 0.3;
    const pulse = 1 + Math.sin(t * 2 + phase) * 0.12 + p * 0.15;
    ref.current.scale.setScalar(scale * pulse);
  });

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
      <mesh ref={ref} position={position}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0.85}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
    </Float>
  );
}

function CoreSphere({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const t = state.clock.elapsedTime;
    if (ref.current) ref.current.rotation.y = t * 0.15 + p * Math.PI * 2;
    if (wireRef.current) wireRef.current.rotation.y = -t * 0.1 - p * 0.5;
  });

  return (
    <group>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.2, 2]} />
        <meshStandardMaterial
          color="#0A1929"
          emissive="#FF6B6B"
          emissiveIntensity={0.15}
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>
      <mesh ref={wireRef}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial
          color="#FF6B6B"
          emissive="#FF6B6B"
          emissiveIntensity={0.8}
          transparent
          opacity={0.25}
        />
      </mesh>
    </group>
  );
}

function DataRing({
  radius,
  color,
  speed,
  reduced,
  scrollProgress = 0,
}: {
  radius: number;
  color: string;
  speed: number;
  reduced: boolean;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    ref.current.rotation.z = state.clock.elapsedTime * speed + smooth.current * Math.PI;
  });

  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.008, 8, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.35} />
    </mesh>
  );
}

function BubbleCluster({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const bubbles = useMemo(() => generateBubbles(48), []);
  const groupRef = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (!groupRef.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.05 + smooth.current * Math.PI * 2;
  });

  return (
    <group ref={groupRef}>
      <CoreSphere reduced={reduced} scrollProgress={scrollProgress} />
      <DataRing radius={2.8} color="#4ECDC4" speed={0.08} reduced={reduced} scrollProgress={scrollProgress} />
      <DataRing radius={3.4} color="#FF6B6B" speed={-0.05} reduced={reduced} scrollProgress={scrollProgress} />
      {bubbles.map((b, i) => (
        <SentimentBubble key={i} {...b} reduced={reduced} scrollProgress={scrollProgress} />
      ))}
    </group>
  );
}

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  const reduced = useReducedMotion();

  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
      dpr={[1, 1.5]}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="spiral" />
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#FF6B6B" />
      <pointLight position={[-5, -3, 3]} intensity={0.8} color="#4ECDC4" />
      <Stars radius={80} depth={40} count={1200} factor={3} saturation={0} fade speed={0.5} />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.7} scaleIntensity={0.2}>
        <BubbleCluster reduced={reduced} scrollProgress={scrollProgress} />
      </ScrollSceneGroup>
    </Canvas>
  );
}
