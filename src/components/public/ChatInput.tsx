"use client";

import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

type Props = {
  onSubmit: (text: string) => void;
  disabled: boolean;
  ttsEnabled: boolean;
  onTtsToggle: () => void;
};

const MAX_HEIGHT = 100;

// Extend window type for webkit prefix
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export default function ChatInput({ onSubmit, disabled, ttsEnabled, onTtsToggle }: Props) {
  const { lang } = useLanguage();
  const tr = t[lang];
  const [value, setValue]       = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const textareaRef   = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Initialise speech recognition on mount
  useEffect(() => {
    const API = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!API) return;
    setSupported(true);
    const rec = new API();
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join("");
      setValue(transcript);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
  }, []);

  // Restore focus when loading ends
  useEffect(() => {
    if (!disabled) textareaRef.current?.focus();
  }, [disabled]);

  // Auto-resize textarea up to MAX_HEIGHT
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [value]);

  // Stop wheel events from bubbling to chat scroll handler
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollHeight > el.clientHeight) e.stopPropagation();
    };
    el.addEventListener("wheel", onWheel);
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    onSubmit(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.overflowY = "hidden";
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleMic = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      setValue("");
      recognitionRef.current.start();
      setListening(true);
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full px-4" style={{ maxWidth: "min(680px, 92vw)" }}>
      <div className="flex items-end gap-3 border border-white/70 rounded-3xl px-5 py-3 bg-transparent">

        {/* Speaker toggle */}
        <button
          onClick={onTtsToggle}
          disabled={disabled}
          tabIndex={-1}
          className={`shrink-0 mb-0.5 transition-colors ${ttsEnabled ? "text-white" : "text-white/40 hover:text-white/70"}`}
        >
          {ttsEnabled ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>

        {/* Divider between audio controls */}
        {supported && (
          <div className="shrink-0 w-px h-4 bg-white/20 mb-0.5" />
        )}

        {/* Mic — hidden on unsupported browsers */}
        {supported && (
          <button
            onClick={toggleMic}
            disabled={disabled}
            tabIndex={-1}
            className={`shrink-0 mb-0.5 transition-colors ${listening ? "text-white" : "text-white/70 hover:text-white"}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <line x1="12" y1="19" x2="12" y2="22" />
              <line x1="9" y1="22" x2="15" y2="22" />
            </svg>
          </button>
        )}

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          placeholder={listening ? tr.listening : tr.placeholder}
          className="flex-1 bg-transparent text-white/70 text-xs md:text-sm placeholder-white/50 outline-none resize-none leading-relaxed"
          style={{ overflowY: "hidden" }}
        />

        {/* Send */}
        <button
          onClick={handleSubmit}
          className="text-white/70 hover:text-white transition-colors shrink-0 mb-0.5"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 6v6a2 2 0 0 1-2 2H5" />
            <polyline points="9 10 5 14 9 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
