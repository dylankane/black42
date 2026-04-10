"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 15;

function randomSpawn() {
  const angle = Math.random() * Math.PI * 2;
  const radius = 80 + Math.random() * 200;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    z: -(Math.random() * 280 + 10),
    speed: 8 + Math.random() * 12,
  };
}

export default function ParticleDrift() {
  const meshRef = useRef<THREE.Points>(null);

  const particles = useRef(
    Array.from({ length: COUNT }, () => randomSpawn())
  );

  const positions = useMemo(() => new Float32Array(COUNT * 3), []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    particles.current.forEach((p, i) => {
      const dist = Math.sqrt(p.x * p.x + p.y * p.y);

      if (dist < 3) {
        // Disappear and respawn at a new random point
        Object.assign(p, randomSpawn());
      } else {
        // Drift toward center
        p.x -= (p.x / dist) * p.speed * delta;
        p.y -= (p.y / dist) * p.speed * delta;
      }

      positions[i * 3]     = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });

    (meshRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial
        color="#ffffff"
        size={1.2}
        sizeAttenuation={false}
        transparent
        opacity={0.7}
        fog={false}
      />
    </points>
  );
}
