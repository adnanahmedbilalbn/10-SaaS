"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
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

const NODES: [number, number, number][] = [
  [0, 0, 0],
  [-2.5, 1.2, 0.5],
  [2.5, 1, -0.3],
  [-1.8, -1.5, 0.2],
  [2, -1.2, 0.4],
  [0, 2.2, -0.5],
  [-3, -0.5, -0.8],
  [3.2, 0.3, 0.6],
];

const EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 7], [3, 6], [4, 7], [1, 3], [2, 4], [5, 6], [6, 7],
];

function WireNode({ position, reduced }: { position: [number, number, number]; reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current || reduced) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3 + position[0]) * 0.15;
    ref.current.scale.setScalar(pulse);
  });
  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[0.18, 0]} />
      <meshBasicMaterial color="#00E5FF" wireframe />
    </mesh>
  );
}

function ConnectionPipe({
  start,
  end,
  reduced,
  index,
}: {
  start: [number, number, number];
  end: [number, number, number];
  reduced: boolean;
  index: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const curve = useMemo(() => {
    const mid: [number, number, number] = [
      (start[0] + end[0]) / 2,
      (start[1] + end[1]) / 2 + 0.3,
      (start[2] + end[2]) / 2,
    ];
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(...start),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end),
    ]);
  }, [start, end]);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.35;
  });

  return (
    <mesh ref={ref}>
      <tubeGeometry args={[curve, 32, 0.02, 6, false]} />
      <meshBasicMaterial color="#00E5FF" transparent opacity={0.5} />
    </mesh>
  );
}

function NodeGraph({ reduced }: { reduced: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current || reduced) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.08;
  });

  return (
    <group ref={groupRef}>
      {EDGES.map(([a, b], i) => (
        <ConnectionPipe key={i} start={NODES[a]} end={NODES[b]} reduced={reduced} index={i} />
      ))}
      {NODES.map((pos, i) => (
        <WireNode key={i} position={pos} reduced={reduced} />
      ))}
      <gridHelper args={[12, 24, "#1A2F4A", "#0F1F3D"]} position={[0, -2.5, 0]} />
    </group>
  );
}

function Scene({ reduced }: { reduced: boolean }) {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 5, 5]} intensity={0.8} color="#00E5FF" />
      <NodeGraph reduced={reduced} />
    </>
  );
}

export default function Hero3DScene() {
  const reduced = useReducedMotion();
  return (
    <Canvas
      camera={{ position: [0, 1, 8], fov: 50 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
      dpr={[1, 1.5]}
    >
      <Scene reduced={reduced} />
    </Canvas>
  );
}
