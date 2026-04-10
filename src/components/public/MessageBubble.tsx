"use client";

import { motion } from "framer-motion";
import { useRef, useState, useLayoutEffect, useEffect } from "react";

type Props = {
  text: string;
  role: "agent" | "user";
  fromInput?: boolean;
  restY: number;       // px: zone center offset from hole (negative = above, positive = below)
  fromInputY?: number; // px: input area offset from hole (user fromInput only)
};

// Max text height keeps the bubble within its zone
// Zone height = 50vh - HOLE_EDGE_VH(14) - OUTER_RESERVE_PX(160) = 36vh - 160px
const TEXT_MAX_H = "calc(36vh - 160px)";

function buildPath(w: number, h: number, isAgent: boolean): string {
  const r = 14;
  const tw = 8;
  const th = 12;

  if (isAgent) {
    // tail at bottom-center, pointing down toward hole
    const tx = w / 2;
    return [
      `M ${r} 0`, `H ${w - r}`, `Q ${w} 0 ${w} ${r}`,
      `V ${h - r}`, `Q ${w} ${h} ${w - r} ${h}`,
      `H ${tx + tw}`, `L ${tx} ${h + th}`, `L ${tx - tw} ${h}`,
      `H ${r}`, `Q 0 ${h} 0 ${h - r}`, `V ${r}`, `Q 0 0 ${r} 0`, `Z`,
    ].join(" ");
  } else {
    // tail at bottom-right, pointing down toward input send button
    const tx = w - 28;
    return [
      `M ${r} 0`, `H ${w - r}`, `Q ${w} 0 ${w} ${r}`,
      `V ${h - r}`, `Q ${w} ${h} ${w - r} ${h}`,
      `H ${tx + tw}`, `L ${tx} ${h + th}`, `L ${tx - tw} ${h}`,
      `H ${r}`, `Q 0 ${h} 0 ${h - r}`, `V ${r}`, `Q 0 0 ${r} 0`, `Z`,
    ].join(" ");
  }
}

export default function MessageBubble({
  text,
  role,
  fromInput = false,
  restY,
  fromInputY = 300,
}: Props) {
  const isAgent = role === "agent";
  const outerRef = useRef<HTMLDivElement>(null);
  const textRef  = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    setSize({ w: el.offsetWidth, h: el.offsetHeight });
  }, [text]);

  // Stop wheel events reaching the chat history scroll handler when text is scrollable
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollHeight > el.clientHeight) e.stopPropagation();
    };
    el.addEventListener("wheel", onWheel);
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Centre the bubble: subtract half its height so the bubble's center lands at the zone center
  const centeredY = restY - (size?.h ?? 0) / 2;

  const initial = fromInput
    ? { scale: 0.4, opacity: 0, y: fromInputY }
    : { scale: 0,   opacity: 0, y: 0 };

  return (
    <motion.div
      initial={initial}
      animate={{ scale: 1, opacity: 1, y: centeredY }}
      exit={{ scale: 0, opacity: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 30, damping: 18 }}
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        x: "-50%",
        width: "max-content",
        minWidth: "12rem",
        maxWidth: "min(32rem, 90vw)",
        transformOrigin: "center center",
        zIndex: 10,
        pointerEvents: "auto",
      }}
    >
      <div ref={outerRef} style={{ position: "relative", width: "100%" }}>
        {size && (
          <svg
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            <path
              d={buildPath(size.w, size.h, isAgent)}
              fill="transparent"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1"
            />
          </svg>
        )}

        <div style={{ padding: "16px 20px" }}>
          <div
            ref={textRef}
            style={{
              maxHeight: TEXT_MAX_H,
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            <div
              className="text-white text-xs md:text-sm leading-relaxed text-center"
              style={{
                textShadow: "0 0 12px rgba(0,0,0,1), 0 1px 4px rgba(0,0,0,0.95)",
              }}
            >
              {text}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
