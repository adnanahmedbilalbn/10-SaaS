"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { ScrollCamera, ScrollSceneGroup } from "./Scroll3DHelpers";

const GOLD = "#C9A84C";
const MARBLE = "#E8E0D4";
const MARBLE_VEIN = "#C4B8A8";

interface Hero3DSceneProps {
  scrollProgress?: number;
  fullViewport?: boolean;
}

function LightRays({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.08 + p * 0.3;
      groupRef.current.position.y = 3.5 - p * 1.5;
    }
  });

  return (
    <group ref={groupRef} position={[0, 3.5, 0]}>
      {Array.from({ length: 7 }).map((_, i) => {
        const angle = ((i - 3) / 7) * 0.6;
        return (
          <mesh key={i} position={[angle * 0.8, 0, 0]} rotation={[0.3, angle, 0]}>
            <coneGeometry args={[0.04, 4, 4, 1, true]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.12} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <pointLight position={[0, 1, 0]} intensity={2} color={GOLD} distance={8} />
    </group>
  );
}

function MarblePedestal() {
  return (
    <group position={[0, -1.2, 0]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[1.4, 1.6, 0.3, 32]} />
        <meshStandardMaterial color={MARBLE} metalness={0.1} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[2.2, 0.5, 2.2]} />
        <meshStandardMaterial color={MARBLE_VEIN} metalness={0.05} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.75, 0]}>
        <boxGeometry args={[2.6, 0.3, 2.6]} />
        <meshStandardMaterial color="#2A2A2A" metalness={0.3} roughness={0.6} />
      </mesh>
    </group>
  );
}

function ScalesOfJustice({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const beamRef = useRef<THREE.Group>(null);
  const leftPanRef = useRef<THREE.Group>(null);
  const rightPanRef = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const swing = Math.sin(state.clock.elapsedTime * 0.8) * 0.12 + p * 0.2;
    if (beamRef.current) beamRef.current.rotation.z = swing;
    if (leftPanRef.current) leftPanRef.current.rotation.z = -swing;
    if (rightPanRef.current) rightPanRef.current.rotation.z = -swing;
  });

  function Pan({ side }: { side: "left" | "right" }) {
    const x = side === "left" ? -1.1 : 1.1;
    const ref = side === "left" ? leftPanRef : rightPanRef;
    return (
      <group ref={ref} position={[x, -0.5, 0]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.7, 8]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.04, 24]} />
          <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} emissive={GOLD} emissiveIntensity={0.15} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.06, 24]} />
          <meshStandardMaterial color={MARBLE} metalness={0.1} roughness={0.4} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, 0.3, 0]}>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 1.2, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.95} roughness={0.1} emissive={GOLD} emissiveIntensity={0.3} />
      </mesh>
      <group ref={beamRef} position={[0, 0.35, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 2.4, 12]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
        </mesh>
        <Pan side="left" />
        <Pan side="right" />
      </group>
    </group>
  );
}

function GoldParticles({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const ref = useRef<THREE.Points>(null);
  const count = 80;
  const smooth = useRef(0);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = Math.random() * 4 - 1;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return pos;
  }, []);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.03 + p * Math.PI * 2;
      ref.current.position.y = p * 1.5 - 0.5;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color={GOLD} transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 5.5], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="dive" />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 2]} intensity={0.8} color="#FFF5E0" />
      <directionalLight position={[-2, 3, -1]} intensity={0.3} color={GOLD} />
      <LightRays scrollProgress={scrollProgress} />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.6} scaleIntensity={0.2}>
        <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.3}>
          <group>
            <ScalesOfJustice scrollProgress={scrollProgress} />
            <MarblePedestal />
          </group>
        </Float>
        <GoldParticles scrollProgress={scrollProgress} />
      </ScrollSceneGroup>
    </Canvas>
  );
}
