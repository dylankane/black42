"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Texture for the gravitational lensing glow ring around the event horizon

// Subtle outer ambient glow (large soft halo)
function createOuterGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
  gradient.addColorStop(0,    "rgba(160, 160, 180, 0.18)");
  gradient.addColorStop(0.35, "rgba(130, 130, 150, 0.10)");
  gradient.addColorStop(0.65, "rgba(110, 110, 125, 0.05)");
  gradient.addColorStop(1.0,  "rgba(90,  90,  105, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function AccretionDisk() {
  const ref = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const innerR = 2.0;
    const outerR = 2.65;
    const geo = new THREE.RingGeometry(innerR, outerR, 180, 8);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      const t = (r - innerR) / (outerR - innerR); // 0 = inner, 1 = outer

      let cr: number, cg: number, cb: number;

      if (t < 0.15) {
        // Inner edge: bright blue-white
        const u = t / 0.15;
        cr = 0.8 + u * 0.2;
        cg = 0.88 + u * 0.12;
        cb = 1.0;
      } else if (t < 0.45) {
        // Blue-white to pure white
        const u = (t - 0.15) / 0.3;
        cr = 1.0;
        cg = 1.0;
        cb = 1.0 - u * 0.05;
      } else if (t < 0.72) {
        // White to cool grey-white
        const u = (t - 0.45) / 0.27;
        cr = 1.0 - u * 0.25;
        cg = 1.0 - u * 0.25;
        cb = 1.0 - u * 0.2;
      } else {
        // Gentle fade to dim grey — never reaches black
        const u = (t - 0.72) / 0.28;
        const v = 0.75 - u * 0.45;
        cr = v;
        cg = v;
        cb = v;
      }

      colors[i * 3]     = Math.max(0, cr);
      colors[i * 3 + 1] = Math.max(0, cg);
      colors[i * 3 + 2] = Math.max(0, cb);
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.14;
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI * 0.19, 0, 0]}>
      <primitive object={geometry} attach="geometry" />
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={0.88}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// Counter-rotating outer dust ring for depth
function OuterDustRing() {
  const ref = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.RingGeometry(2.4, 7.2, 120, 3);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      const t = (r - 2.4) / 4.8;
      const fade = (1 - t) * 0.5;
      colors[i * 3]     = fade;
      colors[i * 3 + 1] = fade;
      colors[i * 3 + 2] = fade;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = -state.clock.elapsedTime * 0.07;
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI * 0.19, 0, 0]}>
      <primitive object={geometry} attach="geometry" />
      <meshBasicMaterial
        vertexColors
        transparent
        opacity={0.45}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export default function BlackHole() {
  const outerGlowTex = useMemo(() => createOuterGlowTexture(), []);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const s = 0.5 + Math.sin(state.clock.elapsedTime * 0.85) * 0.04;
    groupRef.current.scale.set(s, s, s);
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={[0.5, 0.5, 0.5]}>
      {/* Outer ambient halo */}
      <sprite scale={[50, 50, 1]}>
        <spriteMaterial
          map={outerGlowTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Accretion disk */}
      <AccretionDisk />
      <OuterDustRing />

      {/* Event horizon — solid black sphere */}
      <mesh renderOrder={1}>
        <sphereGeometry args={[2.0, 64, 64]} />
        <meshBasicMaterial color="#000000" depthWrite={true} />
      </mesh>

    </group>
  );
}
