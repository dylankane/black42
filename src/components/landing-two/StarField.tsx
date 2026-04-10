"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import BlackHole from "./BlackHole";
import ParticleDrift from "./ParticleDrift";

function createStarTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

function Stars() {
  const meshRef = useRef<THREE.Points>(null);
  const starTexture = useMemo(() => createStarTexture(), []);

  const positions = useMemo(() => {
    const count = 5000;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      arr[i3]     = (Math.random() - 0.5) * 600;
      arr[i3 + 1] = (Math.random() - 0.5) * 600;
      arr[i3 + 2] = -(Math.random() * 280 + 10);
    }
    return arr;
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.z = state.clock.elapsedTime * 0.02;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial
        color="#dde8ff"
        size={0.9}
        sizeAttenuation
        transparent
        opacity={0.8}
        fog={false}
        map={starTexture}
        alphaTest={0.01}
      />
    </points>
  );
}

export default function StarField() {
  return (
    <Canvas
      camera={{ position: [0, 0, 20], fov: 75 }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.1} />
      <Stars />
      <BlackHole />
      <ParticleDrift />
      <EffectComposer>
        <Bloom intensity={4} luminanceThreshold={0.1} luminanceSmoothing={0.9} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
