"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

function PulsingGroup({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.055;
    ref.current.scale.set(s, s, s);
  });
  return <group ref={ref}>{children}</group>;
}

export default function BlackHole() {
  return (
    <>
      <PulsingGroup>
        {/* Opaque black disc — blocks stars */}
        <mesh position={[0, 0, 1]}>
          <circleGeometry args={[1.5, 64]} />
          <meshBasicMaterial color="black" />
        </mesh>
        {/* White ring — bloom spreads this into a wide soft glow */}
        <mesh position={[0, 0, 1]}>
          <ringGeometry args={[1.5, 1.58, 64]} />
          <meshBasicMaterial color={new THREE.Color(3, 3, 3)} />
        </mesh>
      </PulsingGroup>
      <EffectComposer>
        <Bloom intensity={4} luminanceThreshold={0.1} luminanceSmoothing={0.9} mipmapBlur />
      </EffectComposer>
    </>
  );
}
