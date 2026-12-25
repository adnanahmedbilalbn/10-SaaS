"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Line } from "@react-three/drei";
import * as THREE from "three";

const STATIONS = [
  { x: 0, label: "ingest" },
  { x: -14, label: "parse" },
  { x: -28, label: "diagram" },
  { x: -42, label: "export" },
];

function BlueprintFloor() {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.x = scroll.offset * 45;
  });

  return (
    <group ref={ref}>
      {Array.from({ length: 80 }).map((_, i) => {
        const x = -i * 2;
        return (
          <group key={i} position={[x, -2, 0]}>
            <gridHelper args={[4, 8, "#1A2F4A", "#0F1F3D"]} />
          </group>
        );
      })}
    </group>
  );
}

function WireNode({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3 + position[0]) * 0.2;
    ref.current.scale.setScalar(pulse);
  });
  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[0.22, 0]} />
      <meshBasicMaterial color="#00E5FF" wireframe />
    </mesh>
  );
}

function NodeCluster({ offsetX }: { offsetX: number }) {
  const nodes = useMemo(() => {
    const n: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      n.push([offsetX + Math.cos(angle) * 2, Math.sin(angle) * 1.5, (Math.random() - 0.5)]);
    }
    n.push([offsetX, 0, 0]);
    return n;
  }, [offsetX]);

  return (
    <group>
      {nodes.map((pos, i) => (
        <WireNode key={i} position={pos} />
      ))}
      {nodes.slice(0, -1).map((pos, i) => (
        <Line key={`l${i}`} points={[nodes[nodes.length - 1], pos]} color="#00E5FF" transparent opacity={0.35} />
      ))}
    </group>
  );
}

function DataPipe({ start, end }: { start: [number, number, number]; end: [number, number, number] }) {
  const curve = useMemo(() => {
    const mid: [number, number, number] = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2 + 0.5, (start[2] + end[2]) / 2];
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(...start),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end),
    ]);
  }, [start, end]);

  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.35 + Math.sin(state.clock.elapsedTime * 2 + start[0]) * 0.25;
  });

  return (
    <mesh ref={ref}>
      <tubeGeometry args={[curve, 24, 0.03, 6, false]} />
      <meshBasicMaterial color="#00E5FF" transparent opacity={0.5} />
    </mesh>
  );
}

function PipelineSegment({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0]}>
      <NodeCluster offsetX={0} />
      <DataPipe start={[x, 0, 0]} end={[x - 5, 1.2, 0.3]} />
      <DataPipe start={[x, 0, 0]} end={[x - 5, -1, -0.2]} />
      <mesh position={[0, 0, -1]}>
        <boxGeometry args={[3, 2, 0.05]} />
        <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

function HorizontalWorld() {
  const scroll = useScroll();
  const worldRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!worldRef.current) return;
    const p = scroll.offset;
    worldRef.current.position.x = p * 48;
    worldRef.current.position.y = Math.sin(p * Math.PI * 2) * 0.3;
  });

  return (
    <group ref={worldRef}>
      {STATIONS.map((s) => (
        <PipelineSegment key={s.x} x={s.x} />
      ))}
      <BlueprintFloor />
    </group>
  );
}

function HorizontalCamera() {
  const scroll = useScroll();

  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.x = -p * 48 + 2;
    cam.position.y = 1.2 + Math.sin(p * Math.PI) * 0.5;
    cam.position.z = 7 - p * 2;
    cam.lookAt(-p * 48 - 5, 0, 0);
  });

  return null;
}

function ScanBeam() {
  const ref = useRef<THREE.Mesh>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const p = scroll.offset;
    ref.current.position.x = -p * 48 + 3;
    ref.current.position.y = -1.5;
    ref.current.scale.x = 1 + scroll.range(0.2, 0.2) * 2;
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.08 + Math.sin(state.clock.elapsedTime * 4) * 0.04;
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[8, 0.5]} />
      <meshBasicMaterial color="#00E5FF" transparent opacity={0.1} />
    </mesh>
  );
}

export function FlowDiagScrollScene() {
  return (
    <>
      <HorizontalCamera />
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 4, 6]} intensity={1} color="#00E5FF" />
      <HorizontalWorld />
      <ScanBeam />
    </>
  );
}
