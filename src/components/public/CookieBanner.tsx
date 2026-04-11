"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";
import { loadGA } from "@/lib/analytics/ga";

const CONSENT_KEY = "b42_consent";
const SEEN_KEY    = "b42_consent_seen";

export default function CookieBanner() {
  const { lang } = useLanguage();
  const tr = t[lang];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // If a decision was already made in a previous session, respect it
    const prior = localStorage.getItem(CONSENT_KEY);
    if (prior === "accepted") { loadGA(); return; }
    if (prior === "declined") { return; }

    // Don't re-show if already visible this tab session (e.g. navigated away and back)
    if (sessionStorage.getItem(SEEN_KEY)) { setVisible(true); return; }

    // On the home page: wait for pageReady then 3s (after greeting settles)
    // On other pages: fall back to a simple 1.5s delay
    let showTimer: ReturnType<typeof setTimeout>;

    const show = (delay: number) => {
      showTimer = setTimeout(() => {
        sessionStorage.setItem(SEEN_KEY, "true");
        setVisible(true);
      }, delay);
    };

    const fallback = setTimeout(() => show(0), 1500);

    const handler = () => {
      clearTimeout(fallback);
      show(5500);
    };

    window.addEventListener("pageReady", handler);
    return () => {
      window.removeEventListener("pageReady", handler);
      clearTimeout(fallback);
      clearTimeout(showTimer);
    };
  }, []);

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    sessionStorage.removeItem(SEEN_KEY);
    loadGA();
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, "declined");
    sessionStorage.removeItem(SEEN_KEY);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
          className="fixed bottom-0 left-0 right-0 z-[100] border-t border-white/10 bg-black/95 backdrop-blur-sm"
        >
          <div className="max-w-5xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-white/55 text-sm tracking-wide leading-relaxed">
              {tr.cookieBannerText}{" "}
              <Link
                href="/info#cookies"
                className="text-white/70 hover:text-white underline underline-offset-2 transition-colors"
              >
                {tr.cookieBannerLink}
              </Link>
            </p>

            <div className="flex items-center gap-6">
              <button
                onClick={decline}
                className="text-white/45 hover:text-white/80 text-xs tracking-widest uppercase transition-colors"
              >
                {tr.cookieBannerDecline}
              </button>
              <button
                onClick={accept}
                className="border border-white/40 hover:border-white/70 text-white/70 hover:text-white text-xs tracking-widest uppercase px-4 py-1.5 transition-colors"
              >
                {tr.cookieBannerAccept}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
