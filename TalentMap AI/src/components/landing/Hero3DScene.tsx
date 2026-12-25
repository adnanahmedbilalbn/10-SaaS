"use client";

import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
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

const TALENT_NODES: [number, number, number][] = [
  [0, 0, 0],
  [-2.2, 1.4, 0.3],
  [2.0, 1.1, -0.4],
  [-1.5, -1.6, 0.5],
  [1.8, -1.3, 0.2],
  [0.3, 2.4, -0.6],
  [-3.0, -0.3, -0.8],
  [3.1, 0.5, 0.7],
  [-0.8, -2.5, 0.4],
  [1.2, 2.0, 0.3],
  [-2.5, 2.0, -0.5],
  [2.5, -2.0, 0.6],
];

const CONNECTIONS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 7], [3, 6], [4, 8],
  [5, 10], [6, 8], [7, 11], [1, 3], [2, 4], [5, 9], [10, 9], [11, 8],
];

function TalentNode({
  position,
  isCenter,
  reduced,
  index,
  scrollProgress = 0,
}: {
  position: [number, number, number];
  isCenter?: boolean;
  reduced: boolean;
  index: number;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const t = state.clock.elapsedTime;
    if (ref.current) {
      const pulse = isCenter ? 1 + Math.sin(t * 2) * 0.15 : 1 + Math.sin(t * 1.5 + index) * 0.1;
      ref.current.scale.setScalar(pulse * (isCenter ? 1.4 : 1) * (1 + p * 0.2));
    }
    if (glowRef.current) {
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.15 + Math.sin(t * 2 + index) * 0.1 + p * 0.15;
    }
  });

  return (
    <group position={position}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[isCenter ? 0.35 : 0.2, 16, 16]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.2} />
      </mesh>
      <mesh ref={ref}>
        <sphereGeometry args={[isCenter ? 0.12 : 0.07, 16, 16]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#F59E0B"
          emissiveIntensity={isCenter ? 1.2 : 0.8}
        />
      </mesh>
    </group>
  );
}

function ConstellationLine({
  start,
  end,
  reduced,
  index,
  scrollProgress = 0,
}: {
  start: [number, number, number];
  end: [number, number, number];
  reduced: boolean;
  index: number;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    ref.current.children.forEach((child) => {
      const mat = (child as THREE.Line).material as THREE.LineBasicMaterial;
      if (mat) mat.opacity = 0.2 + Math.sin(state.clock.elapsedTime * 1.5 + index * 0.5) * 0.15 + smooth.current * 0.2;
    });
  });

  return (
    <group ref={ref}>
      <Line points={[start, end]} color="#F59E0B" transparent opacity={0.35} lineWidth={1} />
    </group>
  );
}

function SpotlightBeam({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.4 + p * 0.5;
    ref.current.rotation.x = -0.5 + Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.04 + p * 0.03;
  });

  return (
    <mesh ref={ref} position={[0, 3, 0]} rotation={[-0.6, 0, 0]}>
      <coneGeometry args={[1.8, 5, 32, 1, true]} />
      <meshBasicMaterial color="#F59E0B" transparent opacity={0.04} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Constellation({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (!groupRef.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.04 + smooth.current * Math.PI * 2;
  });

  return (
    <group ref={groupRef}>
      <SpotlightBeam reduced={reduced} scrollProgress={scrollProgress} />
      {CONNECTIONS.map(([a, b], i) => (
        <ConstellationLine
          key={i}
          start={TALENT_NODES[a]}
          end={TALENT_NODES[b]}
          reduced={reduced}
          index={i}
          scrollProgress={scrollProgress}
        />
      ))}
      {TALENT_NODES.map((pos, i) => (
        <TalentNode key={i} position={pos} isCenter={i === 0} reduced={reduced} index={i} scrollProgress={scrollProgress} />
      ))}
    </group>
  );
}

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  const reduced = useReducedMotion();

  return (
    <Canvas
      camera={{ position: [0, 0.5, 8], fov: 48 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
      dpr={[1, 1.5]}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="constellation" />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 5, 3]} intensity={1} color="#F59E0B" />
      <pointLight position={[-3, 0, 2]} intensity={0.4} color="#F9F9F9" />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.6} scaleIntensity={0.2}>
        <Constellation reduced={reduced} scrollProgress={scrollProgress} />
      </ScrollSceneGroup>
    </Canvas>
  );
}
