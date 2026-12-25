"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Text } from "@react-three/drei";
import * as THREE from "three";
import { ScrollCamera, ScrollSceneGroup } from "./Scroll3DHelpers";

const SIGNAL = "#7C3AED";
const SIGNAL_DARK = "#4C1D95";

interface Hero3DSceneProps {
  scrollProgress?: number;
  fullViewport?: boolean;
}

function AuroraBackground({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.05 + p * 0.3;
      (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.15 + Math.sin(state.clock.elapsedTime * 0.5) * 0.05 + p * 0.1;
      ref.current.position.z = -4 - p * 2;
    }
  });

  return (
    <mesh ref={ref} position={[0, 0, -4]}>
      <planeGeometry args={[20, 12]} />
      <meshBasicMaterial color={SIGNAL} transparent opacity={0.15} />
    </mesh>
  );
}

function AuroraParticles({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const ref = useRef<THREE.Points>(null);
  const count = 300;
  const smooth = useRef(0);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color(SIGNAL);
    const c2 = new THREE.Color("#A855F7");
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2;
      const mix = Math.random();
      const c = c1.clone().lerp(c2, mix);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02 + p * Math.PI * 1.5;
      ref.current.position.y = p * 1.5;
      const pos = ref.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.002;
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} vertexColors transparent opacity={0.7} sizeAttenuation blending={THREE.AdditiveBlending} />
    </points>
  );
}

function SlidePanel({
  position,
  rotation,
  title,
  index,
  scrollProgress = 0,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  title: string;
  index: number;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (ref.current) {
      ref.current.rotation.y = rotation[1] + Math.sin(state.clock.elapsedTime * 0.3 + index) * 0.08 + p * 0.5;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + index * 1.2) * 0.1 + p * 0.4;
      ref.current.position.z = position[2] - p * 0.8;
    }
  });

  return (
    <group ref={ref} position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[2.2, 1.4, 0.04]} />
        <meshStandardMaterial color="#111111" metalness={0.3} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[2.0, 1.2]} />
        <meshStandardMaterial color="#1A1A1A" emissive={SIGNAL} emissiveIntensity={0.05} />
      </mesh>
      <mesh position={[-0.7, 0.35, 0.03]}>
        <planeGeometry args={[0.5, 0.08]} />
        <meshStandardMaterial color={SIGNAL} emissive={SIGNAL} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, -0.1, 0.03]}>
        <planeGeometry args={[1.6, 0.04]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      <mesh position={[0, -0.25, 0.03]}>
        <planeGeometry args={[1.4, 0.04]} />
        <meshStandardMaterial color="#2A2A2A" />
      </mesh>
      <mesh position={[0, -0.4, 0.03]}>
        <planeGeometry args={[1.0, 0.04]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <Text position={[0, 0.55, 0.04]} fontSize={0.1} color={SIGNAL} anchorX="center" anchorY="middle" maxWidth={1.8}>
        {title}
      </Text>
    </group>
  );
}

const SLIDES = [
  { pos: [-2.5, 0.3, 0] as [number, number, number], rot: [0, 0.4, 0.05] as [number, number, number], title: "Problem" },
  { pos: [0, 0.6, -0.5] as [number, number, number], rot: [0, 0, 0] as [number, number, number], title: "Solution" },
  { pos: [2.5, 0.1, 0.3] as [number, number, number], rot: [0, -0.35, -0.05] as [number, number, number], title: "Traction" },
  { pos: [-1.2, -0.8, 0.8] as [number, number, number], rot: [0.1, 0.25, 0.08] as [number, number, number], title: "Market" },
  { pos: [1.5, -0.6, 0.5] as [number, number, number], rot: [-0.05, -0.2, -0.03] as [number, number, number], title: "The Ask" },
];

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="aurora" />
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 3, 2]} intensity={1.2} color={SIGNAL} />
      <pointLight position={[-4, -2, 3]} intensity={0.4} color="#A855F7" />
      <pointLight position={[4, 1, 2]} intensity={0.3} color={SIGNAL_DARK} />
      <AuroraBackground scrollProgress={scrollProgress} />
      <AuroraParticles scrollProgress={scrollProgress} />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.5} scaleIntensity={0.2}>
        <Float speed={0.6} rotationIntensity={0.05} floatIntensity={0.15}>
          <group>
            {SLIDES.map((slide, i) => (
              <SlidePanel
                key={slide.title}
                position={slide.pos}
                rotation={slide.rot}
                title={slide.title}
                index={i}
                scrollProgress={scrollProgress}
              />
            ))}
          </group>
        </Float>
      </ScrollSceneGroup>
    </Canvas>
  );
}
