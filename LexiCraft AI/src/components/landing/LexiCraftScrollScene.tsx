"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float } from "@react-three/drei";
import * as THREE from "three";

const GOLD = "#C9A84C";
const MARBLE = "#E8E0D4";
const MARBLE_VEIN = "#C4B8A8";

function useSceneFade(index: number, pages: number) {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);
  const start = index / pages;
  const span = 1.2 / pages;

  useFrame(() => {
    if (!ref.current) return;
    const t = scroll.range(start, span);
    const fade = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
    ref.current.visible = fade > 0.02;
    ref.current.scale.setScalar(0.4 + fade * 0.6);
    const mat = ref.current.children;
    ref.current.position.y = (1 - fade) * 2;
  });

  return ref;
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
        <meshStandardMaterial color={MARBLE_VEIN} roughness={0.5} />
      </mesh>
    </group>
  );
}

function ScalesOfJustice() {
  const beamRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (beamRef.current) beamRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8) * 0.1;
  });
  return (
    <group position={[0, 0.3, 0]}>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 1.2, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
      </mesh>
      <group ref={beamRef} position={[0, 0.35, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 2.4, 12]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
        </mesh>
        {[-1.1, 1.1].map((x) => (
          <group key={x} position={[x, -0.5, 0]}>
            <mesh>
              <cylinderGeometry args={[0.4, 0.4, 0.05, 24]} />
              <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} emissive={GOLD} emissiveIntensity={0.2} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function SceneScales() {
  const ref = useSceneFade(0, 5);
  return (
    <group ref={ref}>
      <Float speed={1.2} floatIntensity={0.3}>
        <ScalesOfJustice />
        <MarblePedestal />
      </Float>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[((i - 2) / 5) * 0.8, 3, 0]} rotation={[0.3, (i - 2) * 0.15, 0]}>
          <coneGeometry args={[0.03, 3, 4, 1, true]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.1} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function SceneDocuments() {
  const ref = useSceneFade(1, 5);
  const docs = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        x: (i - 2.5) * 0.9,
        y: (i % 3) * 0.4 - 0.5,
        rot: (i - 2.5) * 0.2,
      })),
    []
  );

  return (
    <group ref={ref}>
      {docs.map((d, i) => (
        <Float key={i} speed={1.5} floatIntensity={0.4}>
          <mesh position={[d.x, d.y, 0]} rotation={[0, 0, d.rot]}>
            <boxGeometry args={[0.6, 0.85, 0.02]} />
            <meshStandardMaterial color={MARBLE} roughness={0.6} />
          </mesh>
          <mesh position={[d.x, d.y, 0.015]} rotation={[0, 0, d.rot]}>
            <planeGeometry args={[0.5, 0.7]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.15} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function SceneGavel() {
  const ref = useSceneFade(2, 5);
  const headRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (headRef.current) headRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.5) * 0.35 - 0.2;
  });

  return (
    <group ref={ref}>
      <group ref={headRef} position={[0.3, 0.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.3, 0.5, 16]} />
          <meshStandardMaterial color="#5C4033" roughness={0.7} />
        </mesh>
        <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 12]} />
          <meshStandardMaterial color="#5C4033" roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[0, -0.8, 0]}>
        <cylinderGeometry args={[0.8, 0.9, 0.15, 32]} />
        <meshStandardMaterial color={MARBLE_VEIN} roughness={0.5} />
      </mesh>
    </group>
  );
}

function SceneVault() {
  const ref = useSceneFade(3, 5);
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[2, 2.2, 1.2]} />
        <meshStandardMaterial color="#2A2A2A" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.62]}>
        <circleGeometry args={[0.35, 32]} />
        <meshStandardMaterial color={GOLD} metalness={0.95} roughness={0.1} emissive={GOLD} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0.63]}>
        <torusGeometry args={[0.2, 0.03, 8, 24]} />
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  );
}

function SceneSeal() {
  const ref = useSceneFade(4, 5);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z = state.clock.elapsedTime * 0.15;
  });

  return (
    <group ref={ref}>
      <Float speed={1} floatIntensity={0.2}>
        <ScalesOfJustice />
      </Float>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.5, 0.02, 8, 64]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}>
        <torusGeometry args={[2.8, 0.01, 8, 64]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

function MorphCamera() {
  const scroll = useScroll();

  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    const acts = [
      { x: 0, y: 0.5, z: 5.5 },
      { x: 1.5, y: 0, z: 6 },
      { x: -1, y: 0.3, z: 4.5 },
      { x: 0, y: 0, z: 4 },
      { x: 0, y: 0.8, z: 3.5 },
    ];
    const idx = Math.min(4, Math.floor(p * 5));
    const local = (p * 5) % 1;
    const from = acts[idx];
    const to = acts[Math.min(4, idx + 1)];
    cam.position.x = THREE.MathUtils.lerp(from.x, to.x, local);
    cam.position.y = THREE.MathUtils.lerp(from.y, to.y, local);
    cam.position.z = THREE.MathUtils.lerp(from.z, to.z, local);
    cam.lookAt(0, 0, 0);
  });

  return null;
}

export function LexiCraftScrollScene() {
  return (
    <>
      <MorphCamera />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 2]} intensity={0.9} color="#FFF5E0" />
      <directionalLight position={[-2, 3, -1]} intensity={0.35} color={GOLD} />
      <SceneScales />
      <SceneDocuments />
      <SceneGavel />
      <SceneVault />
      <SceneSeal />
    </>
  );
}
