"use client";

import { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { v4 as uuidv4 } from "uuid";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

type Message = { id: string; role: "agent" | "user"; text: string };

// Zone layout constants — edit these two values to reposition the bubbles
const HOLE_EDGE_VH = 14;      // vh from screen center to zone edge
const OUTER_RESERVE_PX = 160; // px reserved at top and bottom (mirrors input at max height)

function computeZonePositions() {
  const H = window.innerHeight;
  const holeEdgePx = (HOLE_EDGE_VH / 100) * H;

  // Agent zone: from OUTER_RESERVE_PX (top) to (H/2 - holeEdgePx) (hole top)
  const agentZoneCenter = (OUTER_RESERVE_PX + (H / 2 - holeEdgePx)) / 2;

  // User zone: from (H/2 + holeEdgePx) (hole bottom) to (H - OUTER_RESERVE_PX) (above input)
  const userZoneCenter = ((H / 2 + holeEdgePx) + (H - OUTER_RESERVE_PX)) / 2;

  return {
    // y offsets from hole (top:50%) to each zone center, in pixels
    agentRestY: agentZoneCenter - H / 2,   // negative — above hole
    userRestY:  userZoneCenter  - H / 2,   // positive — below hole
    fromInputY: (H - 80)        - H / 2,   // positive — near input, below hole
  };
}

function LoadingDots() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.3 }}
      className="flex gap-1.5 px-4 py-2 border border-white/30 rounded-full w-fit"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-white/60 block"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </motion.div>
  );
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [viewIndex, setViewIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState<Message | null>(null);
  const [positions, setPositions] = useState(() =>
    typeof window !== "undefined"
      ? computeZonePositions()
      : { agentRestY: -150, userRestY: 150, fromInputY: 300 }
  );

  const [ttsEnabled, setTtsEnabled] = useState(false);
  const { lang } = useLanguage();
  const tr = t[lang];

  const sessionId    = useRef<string>("");
  const isLoadingRef = useRef(false);
  const viewIndexRef = useRef(0);
  const messagesRef  = useRef<Message[]>([]);
  const prevLoading  = useRef(false);
  messagesRef.current = messages;
  isLoadingRef.current = isLoading;
  viewIndexRef.current = viewIndex;

  // Recompute zone positions on mount and on resize
  useLayoutEffect(() => {
    const update = () => setPositions(computeZonePositions());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Init session ID from sessionStorage (persists for the browser tab lifetime)
  useEffect(() => {
    const KEY = "b42_session";
    let id = sessionStorage.getItem(KEY);
    if (!id) {
      id = uuidv4();
      sessionStorage.setItem(KEY, id);
    }
    sessionId.current = id;

    // Load any existing history for this session
    fetch(`/api/chat/history?sessionId=${id}`)
      .then((r) => r.json())
      .then((logs: { id: string; role: string; message: string }[]) => {
        if (logs.length > 0) {
          const loaded: Message[] = logs.map((log) => ({
            id: log.id,
            role: log.role === "assistant" ? "agent" : ("user" as const),
            text: log.message,
          }));
          setMessages(loaded);
          setViewIndex(loaded.length - 1);
        }
      })
      .catch(() => {/* silent — fresh session */});
  }, []);

  // Initial greeting — fires 1.5s after loading screen has fully faded
  // Skipped if history was already loaded for this session
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const handler = () => {
      timer = setTimeout(() => {
        setMessages((prev) => {
          if (prev.length > 0) return prev; // history loaded — don't overwrite

          const greetingText = t[lang].greeting;

          // Persist greeting to DB so the agent sees it as part of conversation history
          fetch("/api/chat/history", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId: sessionId.current, message: greetingText }),
          }).catch(() => {/* silent */});

          return [{ id: "init", role: "agent", text: greetingText }];
        });
      }, 1500);
    };
    window.addEventListener("pageReady", handler);
    return () => {
      window.removeEventListener("pageReady", handler);
      clearTimeout(timer);
    };
  }, []);

  // Speak agent response when stream completes and TTS is enabled
  useEffect(() => {
    if (prevLoading.current && !isLoading && ttsEnabled) {
      const lastAgent = [...messages].reverse().find((m) => m.role === "agent");
      if (lastAgent?.text) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(lastAgent.text));
      }
    }
    prevLoading.current = isLoading;
  }, [isLoading, messages, ttsEnabled]);

  // Keep viewIndex at latest when messages arrive or loading ends
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      setViewIndex(messages.length - 1);
    }
  }, [isLoading, messages.length]);

  // Scroll through history one message at a time
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isLoadingRef.current) return;
      if (e.deltaY < 0 && viewIndexRef.current > 0) {
        setViewIndex((v) => v - 1);
      } else if (e.deltaY > 0 && viewIndexRef.current < messagesRef.current.length - 1) {
        setViewIndex((v) => v + 1);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  const handleSubmit = useCallback(async (text: string) => {
    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", text };
    setPendingUser(userMsg);
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    const agentId = `a-${Date.now()}`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sessionId: sessionId.current, lang }),
      });

      if (!res.ok || !res.body) throw new Error("Request failed");

      setMessages((prev) => [...prev, { id: agentId, role: "agent", text: "" }]);
      setPendingUser(null);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => m.id === agentId ? { ...m, text: m.text + chunk } : m)
        );
      }
    } catch (err) {
      console.error("[chat]", err);
      setMessages((prev) => [
        ...prev,
        { id: agentId, role: "agent", text: "something went wrong. try again." },
      ]);
      setPendingUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sliding window — show 2 adjacent messages
  const msgA = messages[viewIndex] ?? null;
  const msgB = viewIndex === 0 ? (messages[1] ?? null) : (messages[viewIndex - 1] ?? null);

  const agentMsg = isLoading
    ? ([...messages].reverse().find((m) => m.role === "agent") ?? null)
    : ([msgA, msgB].find((m) => m?.role === "agent") ?? null);

  const userMsg = isLoading
    ? (pendingUser ?? ([...messages].reverse().find((m) => m.role === "user") ?? null))
    : ([msgA, msgB].find((m) => m?.role === "user") ?? null);

  return (
    <div className="fixed inset-0 pointer-events-none">

      <AnimatePresence>
        {agentMsg && (
          <MessageBubble
            key={agentMsg.id}
            text={agentMsg.text}
            role="agent"
            restY={positions.agentRestY}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {userMsg && (
          <MessageBubble
            key={userMsg.id}
            text={userMsg.text}
            role="user"
            restY={positions.userRestY}
            fromInputY={positions.fromInputY}
            fromInput={userMsg.id === pendingUser?.id}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLoading && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 flex justify-center">
            <LoadingDots key="dots" />
          </div>
        )}
      </AnimatePresence>

      <div className="pointer-events-auto">
        <ChatInput
          onSubmit={handleSubmit}
          disabled={isLoading}
          ttsEnabled={ttsEnabled}
          onTtsToggle={() => {
            if (ttsEnabled) window.speechSynthesis.cancel();
            setTtsEnabled((v) => !v);
          }}
        />
      </div>
    </div>
  );
}
