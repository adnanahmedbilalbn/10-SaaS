"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Line } from "@react-three/drei";
import * as THREE from "three";

const NEON = "#39FF14";
const NAVY = "#0B1426";

function SupplyGlobe() {
  const ref = useRef<THREE.Mesh>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const hero = scroll.range(0, 1 / 5);
    ref.current.rotation.y = state.clock.elapsedTime * 0.15;
    ref.current.scale.setScalar(0.8 + hero * 0.4);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.5, 32, 32]} />
      <meshStandardMaterial color={NAVY} emissive={NEON} emissiveIntensity={0.15} wireframe transparent opacity={0.7} />
    </mesh>
  );
}

function SupplyArcs() {
  const scroll = useScroll();
  const ref = useRef<THREE.Group>(null);
  const arcs = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const startLat = (Math.random() - 0.5) * Math.PI;
      const endLat = (Math.random() - 0.5) * Math.PI;
      const startLon = (i / 8) * Math.PI * 2;
      const endLon = startLon + Math.PI * 0.5;
      const r = 1.55;
      const toVec = (lat: number, lon: number) =>
        new THREE.Vector3(r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(lon));
      return [toVec(startLat, startLon), toVec(endLat, endLon)] as [THREE.Vector3, THREE.Vector3];
    });
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const tunnel = scroll.range(1 / 5, 2 / 5);
    ref.current.visible = tunnel > 0.05;
    ref.current.rotation.y = state.clock.elapsedTime * 0.1;
  });

  return (
    <group ref={ref}>
      {arcs.map(([a, b], i) => (
        <Line key={i} points={[a.toArray(), b.toArray()]} color={NEON} transparent opacity={0.4} />
      ))}
    </group>
  );
}

function AlertNodes() {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const nodes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2;
        return [Math.cos(angle) * 2.5, Math.sin(angle) * 1.5, (Math.random() - 0.5) * 1] as [number, number, number];
      }),
    []
  );

  useFrame((state) => {
    if (!ref.current) return;
    const alerts = scroll.range(2 / 5, 2 / 5);
    ref.current.visible = alerts > 0.05;
    ref.current.position.y = -8;
    ref.current.rotation.z = state.clock.elapsedTime * 0.05;
  });

  return (
    <group ref={ref}>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshBasicMaterial color={i % 3 === 0 ? "#FF4500" : NEON} />
        </mesh>
      ))}
    </group>
  );
}

function DataStream() {
  const ref = useRef<THREE.Points>(null);
  const scroll = useScroll();
  const count = 300;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = -Math.random() * 30;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const stream = scroll.range(1 / 5, 3 / 5);
    ref.current.visible = stream > 0.05;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += 0.08;
      if (arr[i * 3 + 1] > 5) arr[i * 3 + 1] = -30;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color={NEON} transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

function CommandCore() {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const cmd = scroll.range(3 / 5, 2 / 5);
    ref.current.visible = cmd > 0.05;
    ref.current.position.y = -16;
    ref.current.rotation.y = state.clock.elapsedTime * 0.3;
    ref.current.scale.setScalar(cmd);
  });

  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[2, 1.2, 0.1]} />
        <meshStandardMaterial color="#0B1426" emissive={NEON} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[1.8, 1]} />
        <meshBasicMaterial color={NEON} transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

function TunnelCamera() {
  const scroll = useScroll();
  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.y = -p * 18;
    cam.position.z = 7 - p * 3;
    cam.position.x = Math.sin(p * Math.PI) * 0.5;
    cam.lookAt(0, -p * 18, 0);
  });
  return null;
}

export function SupplyMindScrollScene() {
  return (
    <>
      <TunnelCamera />
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 5, 5]} intensity={1} color={NEON} />
      <SupplyGlobe />
      <SupplyArcs />
      <DataStream />
      <AlertNodes />
      <CommandCore />
    </>
  );
}
