"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Line, Float } from "@react-three/drei";
import * as THREE from "three";

const CITRUS = "#F59E0B";
const DIM = "#737373";

function useMorphScene(index: number, pages: number) {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!ref.current) return;
    const t = scroll.range(index / pages, 1.15 / pages);
    const fade = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
    ref.current.visible = fade > 0.02;
    ref.current.scale.setScalar(0.35 + fade * 0.65);
    ref.current.position.y = (1 - fade) * 1.5;
  });

  return ref;
}

function TalentNode({ position, bright = false }: { position: [number, number, number]; bright?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.12;
    ref.current.scale.setScalar((bright ? 1.3 : 1) * pulse);
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[bright ? 0.18 : 0.1, 16, 16]} />
      <meshStandardMaterial color={bright ? CITRUS : DIM} emissive={bright ? CITRUS : "#444"} emissiveIntensity={bright ? 0.9 : 0.2} />
    </mesh>
  );
}

function SceneConstellation() {
  const ref = useMorphScene(0, 5);
  const nodes: [number, number, number][] = useMemo(
    () => [
      [0, 0, 0], [-2, 1.2, 0.3], [2, 1, -0.2], [-1.5, -1.4, 0.4], [1.8, -1.2, 0.2],
      [0, 2.2, -0.5], [-2.8, 0, -0.6], [2.6, 0.4, 0.5],
    ],
    []
  );
  const edges = useMemo(() => [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 7], [3, 6], [1, 3], [2, 4]], []);

  return (
    <group ref={ref}>
      {edges.map(([a, b], i) => (
        <Line key={i} points={[nodes[a], nodes[b]]} color={CITRUS} transparent opacity={0.25} />
      ))}
      {nodes.map((p, i) => (
        <TalentNode key={i} position={p} bright={i === 0} />
      ))}
    </group>
  );
}

function SceneSpotlight() {
  const ref = useMorphScene(1, 5);
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (beamRef.current) beamRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.4;
  });

  return (
    <group ref={ref}>
      <mesh ref={beamRef} position={[0, 2, 0]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[1.8, 5, 32, 1, true]} />
        <meshBasicMaterial color={CITRUS} transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>
      <Float speed={1.5}>
        <TalentNode position={[0, 0, 0]} bright />
      </Float>
      {[[-1.5, 0.8, 0], [1.2, -0.6, 0], [-0.5, -1.2, 0.3]].map((p, i) => (
        <TalentNode key={i} position={p as [number, number, number]} />
      ))}
    </group>
  );
}

function SceneSignalScan() {
  const ref = useMorphScene(2, 5);
  const icons = useMemo(
    () => [
      { pos: [-2, 1, 0] as [number, number, number], label: "GH" },
      { pos: [2, 0.5, 0] as [number, number, number], label: "LI" },
      { pos: [0, -1.5, 0.5] as [number, number, number], label: "TW" },
    ],
    []
  );

  return (
    <group ref={ref}>
      {icons.map(({ pos }, i) => (
        <group key={i} position={pos}>
          <mesh>
            <boxGeometry args={[0.9, 0.9, 0.08]} />
            <meshStandardMaterial color="#282828" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[0.6, 0.6]} />
            <meshBasicMaterial color={CITRUS} transparent opacity={0.3} />
          </mesh>
        </group>
      ))}
      <Line points={[[-2, 1, 0], [0, 0, 0], [2, 0.5, 0], [0, -1.5, 0.5]]} color={CITRUS} transparent opacity={0.4} />
      <TalentNode position={[0, 0, 0]} bright />
    </group>
  );
}

function ScenePipeline() {
  const ref = useMorphScene(3, 5);
  return (
    <group ref={ref}>
      {[-2.5, -0.8, 0.8, 2.5].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.5, 0.5, 0.08, 24]} />
            <meshStandardMaterial color={i === 3 ? CITRUS : "#333"} emissive={i === 3 ? CITRUS : "#222"} emissiveIntensity={i === 3 ? 0.5 : 0.1} />
          </mesh>
          {i < 3 && <Line points={[[0.5, 0, 0], [1.3, 0, 0]]} color={CITRUS} transparent opacity={0.35} />}
        </group>
      ))}
    </group>
  );
}

function SceneHire() {
  const ref = useMorphScene(4, 5);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z = state.clock.elapsedTime * 0.12;
  });

  return (
    <group ref={ref}>
      <Float speed={1.2}>
        <group>
          <mesh>
            <torusGeometry args={[1.2, 0.04, 8, 32]} />
            <meshStandardMaterial color={CITRUS} emissive={CITRUS} emissiveIntensity={0.6} metalness={0.8} roughness={0.2} />
          </mesh>
          <TalentNode position={[0, 0, 0]} bright />
        </group>
      </Float>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.4, 0.015, 8, 64]} />
        <meshBasicMaterial color={CITRUS} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

function MorphCamera() {
  const scroll = useScroll();
  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.x = Math.sin(p * Math.PI * 2) * 1.2;
    cam.position.y = 0.3 + Math.cos(p * Math.PI) * 0.8;
    cam.position.z = 7 - p * 2.5;
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export function TalentMapScrollScene() {
  return (
    <>
      <MorphCamera />
      <ambientLight intensity={0.2} />
      <pointLight position={[4, 4, 4]} intensity={1} color={CITRUS} />
      <pointLight position={[-3, -2, 2]} intensity={0.4} color="#FFF" />
      <SceneConstellation />
      <SceneSpotlight />
      <SceneSignalScan />
      <ScenePipeline />
      <SceneHire />
    </>
  );
}
