"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { ScrollCamera, ScrollSceneGroup } from "./Scroll3DHelpers";

const AMBER = "#FFA500";
const DUSK = "#1A1200";

interface Hero3DSceneProps {
  scrollProgress?: number;
  fullViewport?: boolean;
}

function NeighborhoodBlocks({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  const blocks = useMemo(() => {
    const data: { pos: [number, number, number]; size: [number, number, number]; color: string }[] = [];
    for (let x = -4; x <= 4; x++) {
      for (let z = -3; z <= 3; z++) {
        if (Math.random() > 0.35) {
          const h = 0.15 + Math.random() * 0.6;
          data.push({
            pos: [x * 0.55, h / 2 - 0.5, z * 0.55],
            size: [0.45, h, 0.45],
            color: Math.random() > 0.5 ? "#2A1E00" : "#352800",
          });
        }
      }
    }
    return data;
  }, []);

  useFrame(() => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) ref.current.position.y = -p * 0.8;
  });

  return (
    <group ref={ref}>
      {blocks.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.color} metalness={0.1} roughness={0.8} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.52, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color={DUSK} />
      </mesh>
    </group>
  );
}

function PulseRing({ delay, scrollProgress = 0 }: { delay: number; scrollProgress?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) {
      const t = ((state.clock.elapsedTime + delay) % 2.5) / 2.5;
      const scale = 0.3 + t * 2.5 + p * 0.5;
      ref.current.scale.setScalar(scale);
      (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - t) * (1 - p * 0.3);
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <ringGeometry args={[0.15, 0.2, 32]} />
      <meshBasicMaterial color={AMBER} transparent opacity={0.5} side={THREE.DoubleSide} />
    </mesh>
  );
}

function MapPin({
  position,
  height,
  delay,
  scrollProgress = 0,
}: {
  position: [number, number, number];
  height: number;
  delay: number;
  scrollProgress?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (groupRef.current) {
      groupRef.current.position.y = height + Math.sin(state.clock.elapsedTime * 1.5 + delay) * 0.05 + p * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <PulseRing delay={delay} scrollProgress={scrollProgress} />
      <PulseRing delay={delay + 0.8} scrollProgress={scrollProgress} />
      <PulseRing delay={delay + 1.6} scrollProgress={scrollProgress} />
      <mesh position={[0, 0.15, 0]}>
        <coneGeometry args={[0.12, 0.3, 8]} />
        <meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.4} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#FFF5E0" emissive={AMBER} emissiveIntensity={0.2} />
      </mesh>
      <pointLight position={[0, 0.4, 0]} intensity={0.5} color={AMBER} distance={2} />
    </group>
  );
}

function WarmParticles({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const ref = useRef<THREE.Points>(null);
  const count = 120;
  const smooth = useRef(0);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = Math.random() * 3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return pos;
  }, []);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02 + p * Math.PI;
      ref.current.position.y = p * 1.2;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color={AMBER} transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

const PINS: { pos: [number, number, number]; h: number; d: number }[] = [
  { pos: [-1.2, 0, -0.8], h: 0.35, d: 0 },
  { pos: [0.6, 0, 0.4], h: 0.55, d: 0.5 },
  { pos: [1.5, 0, -0.3], h: 0.25, d: 1.2 },
  { pos: [-0.4, 0, 1.2], h: 0.45, d: 1.8 },
  { pos: [0.2, 0, -1.4], h: 0.3, d: 2.3 },
];

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 3.5, 5], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="map" />
      <ambientLight intensity={0.3} color="#FFF5E0" />
      <directionalLight position={[5, 8, 3]} intensity={0.7} color="#FFE4B5" />
      <directionalLight position={[-3, 4, -2]} intensity={0.2} color={AMBER} />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.4} scaleIntensity={0.15}>
        <Float speed={0.8} rotationIntensity={0.05} floatIntensity={0.2}>
          <NeighborhoodBlocks scrollProgress={scrollProgress} />
        </Float>
        {PINS.map((pin, i) => (
          <MapPin key={i} position={pin.pos} height={pin.h} delay={pin.d} scrollProgress={scrollProgress} />
        ))}
        <WarmParticles scrollProgress={scrollProgress} />
      </ScrollSceneGroup>
    </Canvas>
  );
}
