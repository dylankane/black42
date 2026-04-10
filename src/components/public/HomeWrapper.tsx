"use client";

import { useState, Suspense } from "react";
import Constellation from "./Constellation";
import LoadingScreen from "./LoadingScreen";

export default function HomeWrapper() {
  const [canvasReady, setCanvasReady] = useState(false);

  return (
    <>
      <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh" }}>
        <Suspense fallback={null}>
          <Constellation onReady={() => setCanvasReady(true)} />
        </Suspense>
      </div>
      <LoadingScreen canvasReady={canvasReady} minDuration={3000} />
    </>
  );
}
