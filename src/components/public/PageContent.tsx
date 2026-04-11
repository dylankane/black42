"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import ChatInterface from "./ChatInterface";
import LeadForm from "./LeadForm";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

const companies = [
  {
    id: "mkg",
    name: "MKG Digital",
    description: "A full-service digital agency specialising in brand strategy, web development, and performance marketing. MKG Digital builds ambitious digital presences for ambitious brands.",
    url: "#",
    restX: "calc(-50% - 22vw)",
    isTop: true,
  },
  {
    id: "boceto",
    name: "Boceto",
    description: "A creative design studio focused on visual identity and spatial design. Boceto crafts considered aesthetics that communicate with clarity and intent.",
    url: "#",
    restX: "calc(-50% + 22vw)",
    isTop: true,
  },
  {
    id: "ava10",
    name: "AVA 10",
    description: "A precision data and analytics consultancy. AVA 10 transforms complex data into clear strategic decisions, helping organisations understand what the numbers are really saying.",
    url: "#",
    restX: "calc(-50% - 22vw)",
    isTop: false,
  },
  {
    id: "ailabs",
    name: "AI Labs",
    description: "Black 42's research and development arm exploring applied artificial intelligence. AI Labs builds intelligent systems that power the next generation of digital products.",
    url: "#",
    restX: "calc(-50% + 22vw)",
    isTop: false,
  },
];

type Company = typeof companies[0];

function InfoCard({ company, visitLabel }: { company: Company; visitLabel: string }) {
  return (
    <div
      className="text-center px-8 py-7"
      style={{
        width: "min(28rem, 88vw)",
        background: "rgba(0,0,0,0.95)",
        border: "1px solid rgba(255,255,255,0.15)",
        borderRadius: "1rem",
      }}
    >
      <h2 className="text-white text-base font-light tracking-widest uppercase mb-3">
        {company.name}
      </h2>
      <p className="text-white/80 text-sm leading-relaxed">
        {company.description}
      </p>
      <a
        href={company.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-5 text-white/60 hover:text-white text-xs tracking-widest uppercase transition-colors"
      >
        {visitLabel}
      </a>
    </div>
  );
}

const panelSpring = { type: "spring" as const, stiffness: 55, damping: 20 };
const cardSpring  = { type: "spring" as const, stiffness: 22, damping: 18 };
const infoSpring  = { type: "spring" as const, stiffness: 22, damping: 15 };

export default function PageContent() {
  const { lang, setLang } = useLanguage();
  const tr = t[lang];
  const [open, setOpen]                 = useState(false);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [expanded, setExpanded]         = useState<string | null>(null);
  const [showForm, setShowForm]         = useState(false);
  const [cardRestY, setCardRestY]       = useState({ top: "-25vh", bottom: "18vh" });
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const update = () => {
      const portrait = window.innerHeight > window.innerWidth || window.innerWidth < 768;
      setCardRestY(portrait ? { top: "-17vh", bottom: "13vh" } : { top: "-25vh", bottom: "18vh" });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!open) {
      setCardsVisible(false);
      setExpanded(null);
    }
  }, [open]);

  const selectedCompany = companies.find((c) => c.id === expanded) ?? null;

  return (
    <>
      {/* Language selector */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 text-xs tracking-widest pointer-events-auto">
        <button onClick={() => setLang("es")} className={`transition-colors ${lang === "es" ? "text-white" : "text-white/40 hover:text-white"}`}>ES</button>
        <span className="text-white/30">|</span>
        <button onClick={() => setLang("en")} className={`transition-colors ${lang === "en" ? "text-white" : "text-white/40 hover:text-white"}`}>EN</button>
      </div>

      {/* Chat — slides up off screen when panel opens */}
      <motion.div
        className="fixed inset-0"
        animate={{ y: open ? "-100vh" : 0 }}
        transition={panelSpring}
      >
        <ChatInterface />
      </motion.div>

      {/* Panel — transparent, carries title + footer only */}
      <motion.div
        className="fixed inset-0"
        initial={{ y: "100vh" }}
        animate={{ y: open ? 0 : "100vh" }}
        transition={panelSpring}
        onAnimationComplete={() => { if (openRef.current) setCardsVisible(true); }}
        style={{ pointerEvents: open ? "auto" : "none" }}
        onClick={() => { setExpanded(null); setShowForm(false); }}
      >
        <div className="flex flex-col h-full px-10 pt-14 pb-8 w-full">
          <div className="text-center">
            <h1
              className="text-white text-3xl font-light tracking-[0.35em] uppercase"
              style={{ textShadow: "0 0 20px rgba(255,255,255,1), 0 0 60px rgba(255,255,255,0.8), 0 0 100px rgba(255,255,255,0.5)" }}
            >
              Black 42
            </h1>
            <p className="text-white/85 text-sm tracking-[0.3em] uppercase mt-2">
              {tr.solutions}
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); setShowForm(true); }}
              className="mt-7 text-white/70 hover:text-white text-xs tracking-widest uppercase transition-colors"
            >
              {tr.workWithUs}
            </button>
          </div>

          <div className="flex-1" />

          <div className="flex justify-center gap-20 pt-6">
            <Link href="/info" onClick={(e) => e.stopPropagation()} className="text-white/70 hover:text-white transition-colors">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8h.01" />
                <line x1="12" y1="12" x2="12" y2="16" />
              </svg>
            </Link>
            <Link href="/login" onClick={(e) => e.stopPropagation()} className="text-white/70 hover:text-white transition-colors">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Company cards — fixed size, emerge from hole one by one */}
      {companies.map((company, i) => (
        <AnimatePresence key={company.id}>
          {cardsVisible && (
            <motion.div
              key={company.id}
              style={{ position: "fixed", top: "50%", left: "50%", zIndex: 45 }}
              initial={{ scale: 0, opacity: 1, x: "-50%", y: "-50%" }}
              animate={{ scale: 1, opacity: 1, x: company.restX, y: company.isTop ? cardRestY.top : cardRestY.bottom }}
              exit={{
                scale: 0, opacity: 1, x: "-50%", y: "-50%",
                transition: { type: "spring", stiffness: 80, damping: 18 },
              }}
              transition={{ ...cardSpring, delay: i * 0.55 }}
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(expanded === company.id ? null : company.id);
              }}
            >
              <div className={`w-28 h-9 md:w-44 md:h-14 flex items-center justify-center rounded-2xl border transition-colors cursor-pointer select-none
                ${expanded === company.id ? "border-white/90" : "border-white/40 hover:border-white/70"}`}
              >
                <h2 className="text-white/80 text-xs md:text-sm font-light tracking-widest uppercase whitespace-nowrap">
                  {company.name}
                </h2>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      ))}

      {/* Info panel — emerges from hole, tail points toward the originating card */}
      <AnimatePresence mode="wait">
        {selectedCompany && (
          <motion.div
            key={selectedCompany.id}
            style={{ position: "fixed", top: "50%", left: "50%", zIndex: 46 }}
            initial={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
            animate={{ scale: 1, opacity: 1, x: "-50%", y: "-50%" }}
            exit={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
            transition={infoSpring}
            onClick={(e) => e.stopPropagation()}
          >
            <InfoCard company={selectedCompany} visitLabel={tr.visitWebsite} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lead form */}
      <AnimatePresence>
        {showForm && <LeadForm onClose={() => setShowForm(false)} />}
      </AnimatePresence>


      {/* Pill trigger — fixed to right edge, vertically centered */}
      {/* Pill trigger — fixed to right edge, vertically centered */}
      <div className="fixed z-50" style={{ right: "1.75rem", top: "50%", transform: "translateY(-50%)" }}>
        <motion.button
          onClick={() => setOpen((v) => !v)}
          animate={{ y: open ? [0, -4, 0] : [0, 4, 0] }}
          transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" }}
          style={{ display: "block", background: "none", border: "none", padding: 0, cursor: "pointer" }}
        >
          <div style={{
            width: "1rem",
            height: "3.5rem",
            border: "1px solid rgba(255,255,255,0.8)",
            borderRadius: "9999px",
            position: "relative",
          }}>
            <motion.div
              animate={{ top: open ? 45 : 5 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              style={{
                position: "absolute",
                left: "50%",
                x: "-50%",
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "white",
              }}
            />
          </div>
        </motion.button>
      </div>
    </>
  );
}
