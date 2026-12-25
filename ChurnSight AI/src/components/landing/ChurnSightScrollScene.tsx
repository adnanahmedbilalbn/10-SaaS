"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float, Stars, Line } from "@react-three/drei";
import * as THREE from "three";

const ACCOUNTS = [
  { name: "NovaTech", risk: 0.89, pos: [-3, 0, 0] as [number, number, number] },
  { name: "BrightPath", risk: 0.74, pos: [0, 0.5, -1] as [number, number, number] },
  { name: "CloudSync", risk: 0.18, pos: [3, -0.3, 0.5] as [number, number, number] },
  { name: "DataFlow", risk: 0.62, pos: [-1.5, -1, 1] as [number, number, number] },
  { name: "ScaleUp", risk: 0.45, pos: [2, 1, -0.5] as [number, number, number] },
];

function RiskCore() {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const hero = scroll.range(0, 1 / 5);
    const tunnel = scroll.range(1 / 5, 2 / 5);
    ref.current.rotation.y = t * 0.4;
    ref.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    const scale = THREE.MathUtils.lerp(1.2, 0.3, tunnel);
    ref.current.scale.setScalar(scale * (1 + hero * 0.2));
    ref.current.position.z = THREE.MathUtils.lerp(0, -8, tunnel);
  });

  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[1.4, 1]} />
        <meshStandardMaterial color="#FF4500" emissive="#CC3700" emissiveIntensity={0.8} wireframe />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#FFB347" emissive="#FF4500" emissiveIntensity={1} metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh scale={2.2}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#FF4500" transparent opacity={0.06} />
      </mesh>
    </group>
  );
}

function TunnelParticles() {
  const ref = useRef<THREE.Points>(null);
  const count = 400;
  const scroll = useScroll();

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = -Math.random() * 40;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const tunnel = scroll.range(1 / 5, 3 / 5);
    const speed = 0.02 + tunnel * 0.15;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 2] += speed * 60 * state.clock.getDelta();
      if (arr[i * 3 + 2] > 5) arr[i * 3 + 2] = -35;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.visible = tunnel > 0.05;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#FF4500" transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

function AccountNode({ name, risk, position }: { name: string; risk: number; position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const color = risk > 0.7 ? "#FF4500" : risk > 0.4 ? "#CC3700" : "#FFB347";

  useFrame((state) => {
    if (!ref.current) return;
    const accounts = scroll.range(2 / 5, 2 / 5);
    const t = state.clock.elapsedTime;
    ref.current.visible = accounts > 0.1;
    ref.current.position.y = position[1] + Math.sin(t + position[0]) * 0.15;
    ref.current.rotation.y = t * 0.5;
    const scale = THREE.MathUtils.lerp(0, 1, accounts);
    ref.current.scale.setScalar(scale);
  });

  return (
    <group ref={ref} position={position}>
      <mesh>
        <boxGeometry args={[1.2, 0.7, 0.08]} />
        <meshStandardMaterial color="#240E00" emissive={color} emissiveIntensity={0.3} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[1, 0.15]} />
        <meshBasicMaterial color={color} transparent opacity={0.9 * risk} />
      </mesh>
    </group>
  );
}

function ConnectionLine({ end }: { end: [number, number, number] }) {
  return <Line points={[[0, 0, 0], end]} color="#FF4500" transparent opacity={0.25} lineWidth={1} />;
}

function SignalNetwork() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const nodes = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const r = 2.5 + (i % 3) * 0.8;
      return [Math.cos(angle) * r, Math.sin(angle) * r, (Math.random() - 0.5) * 2] as [number, number, number];
    });
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const signals = scroll.range(3 / 5, 2 / 5);
    groupRef.current.visible = signals > 0.05;
    groupRef.current.rotation.z = state.clock.elapsedTime * 0.1;
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.3, 1.2, signals));
  });

  return (
    <group ref={groupRef} position={[0, -12, 0]}>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color={i % 4 === 0 ? "#FFB347" : "#FF4500"} />
        </mesh>
      ))}
      {nodes.map((pos, i) => (i % 3 === 0 ? <ConnectionLine key={`l${i}`} end={pos} /> : null))}
    </group>
  );
}

function OrbitRings() {
  const scroll = useScroll();
  const g1 = useRef<THREE.Group>(null);
  const g2 = useRef<THREE.Group>(null);

  useFrame((state) => {
    const hero = scroll.range(0, 2 / 5);
    const t = state.clock.elapsedTime;
    if (g1.current) {
      g1.current.rotation.z = t * 0.35;
      g1.current.visible = hero > 0;
      g1.current.scale.setScalar(THREE.MathUtils.lerp(1, 3, 1 - hero));
    }
    if (g2.current) {
      g2.current.rotation.z = -t * 0.25;
      g2.current.visible = hero > 0;
    }
  });

  return (
    <>
      <group ref={g1} rotation={[0.6, 0, 0]}>
        <mesh>
          <torusGeometry args={[2.5, 0.02, 8, 64]} />
          <meshBasicMaterial color="#FF4500" transparent opacity={0.6} />
        </mesh>
      </group>
      <group ref={g2} rotation={[1.1, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[3.2, 0.015, 8, 64]} />
          <meshBasicMaterial color="#FFB347" transparent opacity={0.4} />
        </mesh>
      </group>
    </>
  );
}

function ScrollCameraRig() {
  const scroll = useScroll();

  useFrame((state) => {
    const o = scroll.offset;
    const cam = state.camera;
    // Act 1: approach core | Act 2: tunnel rush | Act 3: accounts | Act 4: network | Act 5: pull back
    cam.position.x = Math.sin(o * Math.PI * 2) * 1.5;
    cam.position.y = THREE.MathUtils.lerp(0, -14, o);
    cam.position.z = THREE.MathUtils.lerp(7, 2, Math.min(1, o * 3)) + Math.sin(o * Math.PI) * 2;
    cam.lookAt(0, -o * 14, 0);
  });

  return null;
}

export function ChurnSightScrollScene() {
  return (
    <>
      <ScrollCameraRig />
      <ambientLight intensity={0.15} />
      <pointLight position={[4, 4, 4]} intensity={1.2} color="#FF4500" />
      <pointLight position={[-4, -2, 2]} intensity={0.6} color="#FFB347" />
      <Stars radius={60} count={1200} factor={3} saturation={0} fade speed={0.4} />
      <OrbitRings />
      <Float speed={2} floatIntensity={0.4}>
        <RiskCore />
      </Float>
      <TunnelParticles />
      <group position={[0, -8, 0]}>
        {ACCOUNTS.map((a) => (
          <AccountNode key={a.name} {...a} position={a.pos} />
        ))}
      </group>
      <SignalNetwork />
    </>
  );
}
