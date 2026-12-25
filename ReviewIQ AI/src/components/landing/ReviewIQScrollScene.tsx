"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, Float, Line } from "@react-three/drei";
import * as THREE from "three";

const POS = "#4ECDC4";
const NEG = "#FF6B6B";

function SentimentBubble({
  position,
  positive,
  size,
}: {
  position: [number, number, number];
  positive: boolean;
  size: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const color = positive ? POS : NEG;

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 1.2 + position[0]) * 0.25;
    ref.current.scale.setScalar(size * (1 + Math.sin(t * 2 + position[2]) * 0.1));
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} transparent opacity={0.75} roughness={0.2} />
    </mesh>
  );
}

/** Station 1 — scattered review bubbles */
function BubbleField({ offsetX }: { offsetX: number }) {
  const bubbles = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      pos: [
        offsetX + (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4,
      ] as [number, number, number],
      positive: Math.random() > 0.35,
      size: 0.05 + Math.random() * 0.12,
    }));
  }, [offsetX]);

  return (
    <group>
      {bubbles.map((b, i) => (
        <SentimentBubble key={i} position={b.pos} positive={b.positive} size={b.size} />
      ))}
    </group>
  );
}

/** Station 2 — flowing bubble river (horizontal stream) */
function BubbleRiver({ offsetX }: { offsetX: number }) {
  const ref = useRef<THREE.Group>(null);
  const count = 60;

  const data = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: offsetX - i * 0.35,
      y: Math.sin(i * 0.3) * 1.5,
      positive: i % 3 !== 0,
      size: 0.06 + (i % 5) * 0.02,
    }));
  }, [offsetX]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
  });

  return (
    <group ref={ref}>
      {data.map((d, i) => (
        <SentimentBubble key={i} position={[d.x, d.y, 0]} positive={d.positive} size={d.size} />
      ))}
      <Line
        points={data.map((d) => [d.x, d.y, 0] as [number, number, number])}
        color={POS}
        transparent
        opacity={0.2}
      />
    </group>
  );
}

/** Station 3 — topic cluster orbs */
function TopicClusters({ offsetX }: { offsetX: number }) {
  const clusters = useMemo(
    () => [
      { pos: [offsetX, 1, 0] as [number, number, number], color: NEG, label: "bugs" },
      { pos: [offsetX - 4, -0.5, 1] as [number, number, number], color: POS, label: "praise" },
      { pos: [offsetX - 8, 0.8, -0.5] as [number, number, number], color: POS, label: "features" },
      { pos: [offsetX - 12, -1, 0] as [number, number, number], color: NEG, label: "ux" },
    ],
    [offsetX]
  );

  return (
    <group>
      {clusters.map((c, i) => (
        <Float key={i} speed={1.5} floatIntensity={0.5}>
          <group position={c.pos}>
            <mesh>
              <sphereGeometry args={[0.8 + i * 0.15, 24, 24]} />
              <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={0.4} transparent opacity={0.35} wireframe />
            </mesh>
            {Array.from({ length: 8 }).map((_, j) => {
              const a = (j / 8) * Math.PI * 2;
              return (
                <SentimentBubble
                  key={j}
                  position={[Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0]}
                  positive={c.color === POS}
                  size={0.08}
                />
              );
            })}
          </group>
        </Float>
      ))}
    </group>
  );
}

/** Station 4 — roadmap core */
function RoadmapCore({ offsetX }: { offsetX: number }) {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScroll();

  useFrame((state) => {
    if (!ref.current) return;
    const reveal = scroll.range(3 / 5, 1 / 5);
    ref.current.scale.setScalar(THREE.MathUtils.lerp(0.2, 1.2, reveal));
    ref.current.rotation.y = state.clock.elapsedTime * 0.2;
  });

  return (
    <group ref={ref} position={[offsetX, 0, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color={NEG} emissive={NEG} emissiveIntensity={0.3} wireframe transparent opacity={0.6} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color={POS} emissive={POS} emissiveIntensity={0.9} metalness={0.8} roughness={0.1} />
      </mesh>
      {[POS, NEG].map((color, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, i * Math.PI]}>
          <torusGeometry args={[2.2 + i * 0.4, 0.01, 8, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function SentimentWorld() {
  const scroll = useScroll();
  const worldRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!worldRef.current) return;
    worldRef.current.position.x = scroll.offset * 50;
  });

  return (
    <group ref={worldRef}>
      <BubbleField offsetX={0} />
      <BubbleRiver offsetX={-14} />
      <TopicClusters offsetX={-28} />
      <RoadmapCore offsetX={-42} />
    </group>
  );
}

function HorizontalCamera() {
  const scroll = useScroll();

  useFrame((state) => {
    const p = scroll.offset;
    const cam = state.camera;
    cam.position.x = -p * 50 + 3;
    cam.position.y = 0.5 + Math.sin(p * Math.PI * 1.5) * 1.2;
    cam.position.z = 9 - p * 3;
    cam.lookAt(-p * 50 - 6, 0, 0);
  });

  return null;
}

function SentimentWave() {
  const ref = useRef<THREE.Points>(null);
  const scroll = useScroll();
  const count = 100;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -i * 0.5;
      pos[i * 3 + 1] = Math.sin(i * 0.2) * 2;
      pos[i * 3 + 2] = -2;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.x = scroll.offset * 50;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = Math.sin(i * 0.2 + state.clock.elapsedTime) * 2;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color={NEG} transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

export function ReviewIQScrollScene() {
  return (
    <>
      <HorizontalCamera />
      <ambientLight intensity={0.25} />
      <pointLight position={[5, 5, 5]} intensity={1} color={NEG} />
      <pointLight position={[-5, -3, 4]} intensity={0.8} color={POS} />
      <SentimentWorld />
      <SentimentWave />
    </>
  );
}
