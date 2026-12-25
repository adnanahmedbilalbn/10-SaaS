"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
import * as THREE from "three";
import { ScrollCamera, ScrollSceneGroup } from "./Scroll3DHelpers";

interface Hero3DSceneProps {
  scrollProgress?: number;
  fullViewport?: boolean;
}

function RiskCore({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3 + p * Math.PI * 2;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.15 + p * 0.5;
    }
    if (glowRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05 + p * 0.4;
      glowRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group>
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial color="#FF4500" transparent opacity={0.08} />
      </mesh>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial
          color="#FF4500"
          emissive="#CC3700"
          emissiveIntensity={0.6}
          wireframe
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#FFB347" emissive="#FF4500" emissiveIntensity={0.8} metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

function OrbitRing({ radius, speed, color, tilt, scrollProgress = 0 }: { radius: number; speed: number; color: string; tilt: number; scrollProgress?: number }) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    if (ref.current) ref.current.rotation.z = state.clock.elapsedTime * speed + smooth.current * Math.PI;
  });
  return (
    <group rotation={[tilt, 0, 0]}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[radius, 0.015, 8, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.5} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshBasicMaterial color={color} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function EmberParticles({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const ref = useRef<THREE.Points>(null);
  const count = 200;
  const smooth = useRef(0);
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.05 + smooth.current * Math.PI * 3;
      ref.current.position.y = smooth.current * 2 - 1;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#FF4500" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="orbit" />
      <ambientLight intensity={0.2} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#FF4500" />
      <pointLight position={[-5, -3, 3]} intensity={0.5} color="#FFB347" />
      <Stars radius={50} count={800} factor={2} saturation={0} fade speed={0.5} />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.8} scaleIntensity={0.25}>
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
          <RiskCore scrollProgress={scrollProgress} />
        </Float>
        <OrbitRing radius={2.2} speed={0.4} color="#FF4500" tilt={0.6} scrollProgress={scrollProgress} />
        <OrbitRing radius={2.8} speed={-0.25} color="#FFB347" tilt={1.2} scrollProgress={scrollProgress} />
        <OrbitRing radius={3.4} speed={0.15} color="#CC3700" tilt={0.3} scrollProgress={scrollProgress} />
        <EmberParticles scrollProgress={scrollProgress} />
      </ScrollSceneGroup>
    </Canvas>
  );
}