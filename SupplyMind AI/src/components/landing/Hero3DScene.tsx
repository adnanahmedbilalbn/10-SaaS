"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ScrollCamera, ScrollSceneGroup } from "./Scroll3DHelpers";

interface Hero3DSceneProps {
  scrollProgress?: number;
  fullViewport?: boolean;
}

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

const NODES: { lat: number; lon: number; alert?: boolean }[] = [
  { lat: 40.7, lon: -74, alert: true },
  { lat: 51.5, lon: -0.1 },
  { lat: 35.7, lon: 139.7, alert: true },
  { lat: 22.3, lon: 114.2 },
  { lat: 1.3, lon: 103.8 },
  { lat: -23.5, lon: -46.6 },
  { lat: 48.9, lon: 2.3 },
  { lat: 31.2, lon: 121.5, alert: true },
  { lat: 19.4, lon: -99.1 },
  { lat: -33.9, lon: 151.2 },
];

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function SupplyGlobe({ reduced, scrollProgress = 0 }: { reduced: boolean; scrollProgress?: number }) {
  const globeRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    if (groupRef.current) groupRef.current.rotation.y = state.clock.elapsedTime * 0.08 + p * Math.PI * 2;
    if (globeRef.current) globeRef.current.rotation.x = p * 0.3;
  });

  const nodePositions = useMemo(
    () => NODES.map((n) => latLonToVec3(n.lat, n.lon, 1.52)),
    []
  );

  const arcs = useMemo(() => {
    const pairs: [number, number][] = [
      [0, 1], [1, 6], [2, 3], [3, 4], [0, 8], [5, 9], [2, 7], [4, 7], [6, 1], [8, 5],
    ];
    return pairs.map(([a, b]) => {
      const start = nodePositions[a];
      const end = nodePositions[b];
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.2);
      return new THREE.CatmullRomCurve3([start, mid, end]);
    });
  }, [nodePositions]);

  return (
    <group ref={groupRef}>
      <mesh ref={globeRef}>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshStandardMaterial
          color="#0B1426"
          emissive="#39FF14"
          emissiveIntensity={0.05}
          wireframe
          transparent
          opacity={0.35}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.48, 32, 32]} />
        <meshStandardMaterial color="#111E35" transparent opacity={0.6} roughness={0.8} />
      </mesh>

      {arcs.map((curve, i) => (
        <ArcLine key={i} curve={curve} index={i} reduced={reduced} scrollProgress={scrollProgress} />
      ))}

      {NODES.map((node, i) => (
        <AlertNode key={i} position={nodePositions[i]} alert={node.alert} reduced={reduced} index={i} scrollProgress={scrollProgress} />
      ))}

      <gridHelper args={[8, 16, "#39FF14", "#1A2E48"]} position={[0, -2.5, 0]} />
    </group>
  );
}

function ArcLine({
  curve,
  index,
  reduced,
  scrollProgress = 0,
}: {
  curve: THREE.CatmullRomCurve3;
  index: number;
  reduced: boolean;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);

  useFrame((state) => {
    if (!ref.current || reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.25 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.2 + smooth.current * 0.2;
  });

  return (
    <mesh ref={ref}>
      <tubeGeometry args={[curve, 32, 0.012, 6, false]} />
      <meshBasicMaterial color="#39FF14" transparent opacity={0.4} />
    </mesh>
  );
}

function AlertNode({
  position,
  alert,
  reduced,
  index,
  scrollProgress = 0,
}: {
  position: THREE.Vector3;
  alert?: boolean;
  reduced: boolean;
  index: number;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const smooth = useRef(0);
  const color = alert ? "#FF4500" : "#39FF14";

  useFrame((state) => {
    if (reduced) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const t = state.clock.elapsedTime;
    if (ref.current) {
      const s = 1 + Math.sin(t * 3 + index) * 0.2 + p * 0.15;
      ref.current.scale.setScalar(s);
    }
    if (pulseRef.current && alert) {
      const pulse = 1 + (t % 2) * 0.8;
      pulseRef.current.scale.setScalar(pulse);
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 0.6 - (t % 2) * 0.3;
    }
  });

  return (
    <group position={position}>
      <mesh ref={ref}>
        <octahedronGeometry args={[0.06, 0]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {alert && (
        <mesh ref={pulseRef}>
          <ringGeometry args={[0.08, 0.12, 16]} />
          <meshBasicMaterial color="#FF4500" transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export default function Hero3DScene({ scrollProgress = 0, fullViewport = false }: Hero3DSceneProps) {
  const reduced = useReducedMotion();

  return (
    <Canvas
      camera={{ position: [0, 1.5, 5], fov: 50 }}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent", width: "100%", height: fullViewport ? "100vh" : "100%" }}
      dpr={[1, 1.5]}
    >
      <ScrollCamera scrollProgress={scrollProgress} path="terminal" />
      <ambientLight intensity={0.15} />
      <pointLight position={[3, 3, 5]} intensity={0.8} color="#39FF14" />
      <ScrollSceneGroup scrollProgress={scrollProgress} rotateIntensity={0.5} scaleIntensity={0.15}>
        <SupplyGlobe reduced={reduced} scrollProgress={scrollProgress} />
      </ScrollSceneGroup>
    </Canvas>
  );
}
