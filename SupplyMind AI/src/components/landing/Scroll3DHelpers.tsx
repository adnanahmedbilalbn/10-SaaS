"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type ScrollCameraPath = "orbit" | "dive" | "pan" | "rise" | "spiral" | "constellation" | "terminal" | "editorial" | "aurora" | "map";

export function ScrollCamera({
  scrollProgress,
  path = "orbit",
}: {
  scrollProgress: number;
  path?: ScrollCameraPath;
}) {
  const { camera } = useThree();
  const smooth = useRef(0);

  useFrame(() => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    const pos = new THREE.Vector3();

    switch (path) {
      case "dive":
        pos.set(Math.sin(p * Math.PI) * 0.8, -p * 2.5, 7 - p * 5.5);
        break;
      case "pan":
        pos.set(-3 + p * 6, p * 1.5 - 0.5, 5 - p * 2);
        break;
      case "rise":
        pos.set(0, p * 4 - 1.5, 6.5 - p * 3);
        break;
      case "spiral":
        pos.set(Math.cos(p * Math.PI * 3) * (2.5 - p * 0.5), Math.sin(p * Math.PI * 2) * 1.5, 7 - p * 4);
        break;
      case "constellation":
        pos.set(Math.sin(p * Math.PI * 2) * 2.5, 1 + p * 2, 8 - p * 5);
        break;
      case "terminal":
        pos.set(0, 0.5 - p * 0.5, 7 - p * 4.5);
        camera.rotation.z = p * 0.05;
        break;
      case "editorial":
        pos.set(2 - p * 4, p * 1.2, 6 - p * 2.5);
        break;
      case "aurora":
        pos.set(Math.sin(p * Math.PI) * 1.5, p * 2 - 0.5, 5.5 - p * 3);
        break;
      case "map":
        pos.set(0, 4 - p * 5, 7 - p * 3);
        break;
      case "orbit":
      default:
        pos.set(Math.sin(p * Math.PI * 2) * 2.2, (p - 0.5) * 3, 6.5 - p * 4);
        break;
    }

    camera.position.lerp(pos, 0.1);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export function ScrollSceneGroup({
  scrollProgress,
  children,
  rotateIntensity = 1,
  scaleIntensity = 0.3,
}: {
  scrollProgress: number;
  children: React.ReactNode;
  rotateIntensity?: number;
  scaleIntensity?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const smooth = useRef(0);

  useFrame(() => {
    if (!ref.current) return;
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
    const p = smooth.current;
    ref.current.rotation.y = p * Math.PI * 2 * rotateIntensity;
    ref.current.rotation.x = Math.sin(p * Math.PI) * 0.4 * rotateIntensity;
    const scale = 1 + Math.sin(p * Math.PI) * scaleIntensity;
    ref.current.scale.setScalar(scale);
  });

  return <group ref={ref}>{children}</group>;
}

export function ScrollFog({ scrollProgress, color }: { scrollProgress: number; color: string }) {
  const smooth = useRef(0);
  useFrame(() => {
    smooth.current = THREE.MathUtils.lerp(smooth.current, scrollProgress, 0.06);
  });
  return <fog attach="fog" args={[color, 4 + scrollProgress * 6, 18 + scrollProgress * 10]} />;
}
