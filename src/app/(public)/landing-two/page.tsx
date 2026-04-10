import { Suspense } from "react";
import StarField from "@/components/landing-two/StarField";

export default function LandingTwoPage() {
  return (
    <main className="relative min-h-screen w-full bg-black">
      <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh" }}>
        <Suspense fallback={null}>
          <StarField />
        </Suspense>
      </div>
    </main>
  );
}
