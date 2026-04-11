"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

const INTERESTS = ["Black 42", "MKG Digital", "Boceto", "AVA 10", "AI Labs"];

const formSpring = { type: "spring" as const, stiffness: 28, damping: 18 };

type Props = {
  onClose: () => void;
};

export default function LeadForm({ onClose }: Props) {
  const { lang } = useLanguage();
  const tr = t[lang];
  const [name,        setName]        = useState("");
  const [email,       setEmail]       = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyUrl,  setCompanyUrl]  = useState("");
  const [interest,    setInterest]    = useState("Black 42");
  const [submitted,   setSubmitted]   = useState(false);
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, companyName, companyUrl, interest, source: "form", lang }),
      });

      if (!res.ok) throw new Error("failed");
      setSubmitted(true);
    } catch {
      setError(tr.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      key="lead-form"
      style={{ position: "fixed", top: "50%", left: "50%", zIndex: 50 }}
      initial={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
      animate={{ scale: 1, opacity: 1, x: "-50%", y: "-50%" }}
      exit={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
      transition={formSpring}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="relative px-8 py-8 text-center"
        style={{
          width: "min(28rem, 88vw)",
          background: "rgba(0,0,0,0.92)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "1rem",
        }}
      >
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="thanks"
              initial={{ opacity: 0, y: "1rem" }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="py-6"
            >
              <p className="text-white text-base font-light tracking-widest uppercase mb-3">
                {tr.thankYou}
              </p>
              <p className="text-white/50 text-xs leading-relaxed">
                {tr.inTouch}
              </p>
              <button
                onClick={onClose}
                className="mt-8 text-white/40 hover:text-white text-xs tracking-widest uppercase transition-colors"
              >
                {tr.close}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="text-white text-base font-light tracking-widest uppercase mb-1">
                {tr.formTitle}
              </p>
              <p className="text-white/60 text-xs tracking-wider mb-7">
                {tr.formSubtitle}
              </p>

              <div className="flex flex-col gap-4 text-left">
                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-white/80 text-xs tracking-widest uppercase">{tr.labelName}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bg-transparent border-b border-white/20 text-white text-sm py-1.5 outline-none focus:border-white/50 transition-colors placeholder-white/50"
                    placeholder="your name"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1">
                  <label className="text-white/80 text-xs tracking-widest uppercase">{tr.labelEmail}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-transparent border-b border-white/20 text-white text-sm py-1.5 outline-none focus:border-white/50 transition-colors placeholder-white/50"
                    placeholder="your email"
                  />
                </div>

                {/* Company name */}
                <div className="flex flex-col gap-1">
                  <label className="text-white/80 text-xs tracking-widest uppercase">{tr.labelCompany}</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="bg-transparent border-b border-white/20 text-white text-sm py-1.5 outline-none focus:border-white/50 transition-colors placeholder-white/50"
                    placeholder="your company"
                  />
                </div>

                {/* Company URL */}
                <div className="flex flex-col gap-1">
                  <label className="text-white/80 text-xs tracking-widest uppercase">{tr.labelWebsite}</label>
                  <input
                    type="url"
                    value={companyUrl}
                    onChange={(e) => setCompanyUrl(e.target.value)}
                    className="bg-transparent border-b border-white/20 text-white text-sm py-1.5 outline-none focus:border-white/50 transition-colors placeholder-white/50"
                    placeholder="https://yoursite.com"
                  />
                </div>

                {/* Interest */}
                <div className="flex flex-col gap-1">
                  <label className="text-white/80 text-xs tracking-widest uppercase">{tr.labelInterest}</label>
                  <div className="relative">
                    <select
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full bg-black border-b border-white/20 text-white text-sm py-1.5 outline-none focus:border-white/50 transition-colors appearance-none cursor-pointer pr-6"
                    >
                      {INTERESTS.map((i) => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                    <svg
                      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-white/40"
                      width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                  <p className="text-white/35 text-[10px] leading-relaxed mt-1">{tr.interestHint}</p>
                </div>
              </div>

              {error && (
                <p className="text-red-400/70 text-xs mt-4">{error}</p>
              )}

              <div className="flex items-center justify-between mt-8">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-white/50 hover:text-white/80 text-xs tracking-widest uppercase transition-colors"
                >
                  {tr.cancel}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="text-white hover:text-white/60 text-xs tracking-widest uppercase transition-colors disabled:opacity-40"
                >
                  {loading ? tr.sending : tr.apply}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
