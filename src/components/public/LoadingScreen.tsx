"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Props = {
  canvasReady: boolean;
  minDuration: number;
};

export default function LoadingScreen({ canvasReady, minDuration }: Props) {
  const [timerDone, setTimerDone]   = useState(false);
  const [visible,   setVisible]     = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setTimerDone(true), minDuration);
    return () => clearTimeout(t);
  }, [minDuration]);

  useEffect(() => {
    if (timerDone && canvasReady) setVisible(false);
  }, [timerDone, canvasReady]);

  return (
    <AnimatePresence onExitComplete={() => window.dispatchEvent(new CustomEvent("pageReady"))}>
      {visible && (
        <motion.div
          key="loading"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2, ease: "easeInOut" }}
          style={{
            position: "fixed",
            inset: 0,
            background: "black",
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{
              color: "white",
              fontSize: "clamp(1.8rem, 6vw, 3.5rem)",
              fontWeight: 300,
              letterSpacing: "0.35em",
              textTransform: "uppercase",
              textShadow:
                "0 0 20px rgba(255,255,255,1), 0 0 60px rgba(255,255,255,0.8), 0 0 100px rgba(255,255,255,0.5)",
            }}
          >
            Black 42
          </motion.h1>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
