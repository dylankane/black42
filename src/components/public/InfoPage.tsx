"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

const sectionIds = ["contact", "privacy", "terms", "cookies"] as const;
type SectionId = (typeof sectionIds)[number];

export default function InfoPage() {
  const { lang, setLang } = useLanguage();
  const tr = t[lang].info;

  const [active, setActive] = useState<SectionId>("contact");

  const [contactName,    setContactName]    = useState("");
  const [contactEmail,   setContactEmail]   = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactState,   setContactState]   = useState<"idle" | "sending" | "sent" | "error">("idle");
  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    contact: null,
    privacy: null,
    terms: null,
    cookies: null,
  });

  const sections = [
    { id: "contact" as SectionId, label: tr.navContact },
    { id: "privacy" as SectionId, label: tr.navPrivacy },
    { id: "terms"   as SectionId, label: tr.navTerms   },
    { id: "cookies" as SectionId, label: tr.navCookies },
  ];

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    for (const { id } of sections) {
      const el = sectionRefs.current[id];
      if (!el) continue;
      const observer = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        { rootMargin: "-50% 0px -50% 0px" }
      );
      observer.observe(el);
      observers.push(observer);
    }
    return () => observers.forEach((o) => o.disconnect());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const scrollTo = (id: SectionId) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* ── Sticky nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-white/10">
        {/* Row 1 — language toggle centered */}
        <div className="flex items-center justify-center h-10">
          <div className="flex items-center gap-3 text-xs tracking-widest">
            <button
              onClick={() => setLang("es")}
              className={`transition-colors ${lang === "es" ? "text-white" : "text-white/50 hover:text-white"}`}
            >
              ES
            </button>
            <span className="text-white/30">|</span>
            <button
              onClick={() => setLang("en")}
              className={`transition-colors ${lang === "en" ? "text-white" : "text-white/50 hover:text-white"}`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Row 2 — back + section links */}
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between h-12">
          <Link
            href="/"
            className="text-white/60 hover:text-white text-xs tracking-widest uppercase transition-colors shrink-0"
          >
            {tr.back}
          </Link>

          <div className="flex items-center gap-6">
            {sections.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`relative text-xs tracking-widest uppercase transition-colors pb-1 ${
                  active === id ? "text-white" : "text-white/55 hover:text-white/80"
                }`}
              >
                {label}
                {active === id && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-white" />
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Content ── */}
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20">

        {/* ═══ Contact ═══ */}
        <section
          ref={(el) => { sectionRefs.current.contact = el; }}
          id="contact"
          className="mb-24"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-12">
            {tr.contactTitle}
          </h1>

          {/* Contact cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
            <a
              href="mailto:black42@black42.eu"
              className="border border-white/40 rounded-xl px-6 py-6 hover:border-white/65 transition-colors group"
            >
              <svg className="w-5 h-5 text-white/60 group-hover:text-white/80 transition-colors mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 4L12 13 2 4" />
              </svg>
              <p className="text-xs tracking-widest uppercase text-white/60 mb-1">{tr.cardEmail}</p>
              <p className="text-sm text-white/90">black42@black42.eu</p>
            </a>

            <a
              href="https://wa.me/34677473085"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/40 rounded-xl px-6 py-6 hover:border-white/65 transition-colors group"
            >
              <svg className="w-5 h-5 text-white/60 group-hover:text-white/80 transition-colors mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <p className="text-xs tracking-widest uppercase text-white/60 mb-1">{tr.cardWhatsApp}</p>
              <p className="text-sm text-white/90">+34 677 473 085</p>
            </a>

            <a
              href="tel:+34677473085"
              className="border border-white/40 rounded-xl px-6 py-6 hover:border-white/65 transition-colors group"
            >
              <svg className="w-5 h-5 text-white/60 group-hover:text-white/80 transition-colors mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <p className="text-xs tracking-widest uppercase text-white/60 mb-1">{tr.cardPhone}</p>
              <p className="text-sm text-white/90">+34 677 473 085</p>
            </a>
          </div>

          {/* Send a message form */}
          <div>
            <h2 className="text-sm font-light tracking-[0.2em] uppercase text-white/75 mb-6">
              {tr.formTitle}
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setContactState("sending");
                try {
                  const res = await fetch("/api/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: contactName, email: contactEmail, message: contactMessage }),
                  });
                  if (!res.ok) throw new Error();
                  setContactState("sent");
                  setContactName(""); setContactEmail(""); setContactMessage("");
                } catch {
                  setContactState("error");
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder={tr.namePlaceholder}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                  className="w-full bg-transparent border border-white/40 rounded-lg px-4 py-3 text-sm text-white placeholder-white/50 outline-none focus:border-white/65 transition-colors"
                />
                <input
                  type="email"
                  placeholder={tr.emailPlaceholder}
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  required
                  className="w-full bg-transparent border border-white/40 rounded-lg px-4 py-3 text-sm text-white placeholder-white/50 outline-none focus:border-white/65 transition-colors"
                />
              </div>
              <textarea
                placeholder={tr.messagePlaceholder}
                rows={5}
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                required
                className="w-full bg-transparent border border-white/40 rounded-lg px-4 py-3 text-sm text-white placeholder-white/50 outline-none focus:border-white/65 transition-colors resize-none"
              />
              {contactState === "sent" && (
                <p className="text-white/60 text-xs tracking-wide">{tr.formSent}</p>
              )}
              {contactState === "error" && (
                <p className="text-red-400/70 text-xs tracking-wide">{tr.formError}</p>
              )}
              <button
                type="submit"
                disabled={contactState === "sending" || contactState === "sent"}
                className="border border-white/55 rounded-lg px-8 py-2.5 text-xs tracking-widest uppercase text-white/80 hover:text-white hover:border-white/80 transition-colors disabled:opacity-40"
              >
                {contactState === "sending" ? tr.formSending : tr.send}
              </button>
            </form>
          </div>
        </section>

        <hr className="border-white/10 mb-24" />

        {/* ═══ Privacy Policy ═══ */}
        <section
          ref={(el) => { sectionRefs.current.privacy = el; }}
          id="privacy"
          className="mb-24"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-10">
            {tr.privacyTitle}
          </h1>

          <div className="space-y-8 text-sm leading-relaxed text-white/75">
            <LegalBlock title={tr.privacy1Title}>
              <p>
                {tr.privacy1A}{" "}
                <span className="text-white">black42@black42.eu</span>
                {tr.privacy1B}
              </p>
            </LegalBlock>
            <LegalBlock title={tr.privacy2Title}><p>{tr.privacy2}</p></LegalBlock>
            <LegalBlock title={tr.privacy3Title}><p>{tr.privacy3}</p></LegalBlock>
            <LegalBlock title={tr.privacy4Title}><p>{tr.privacy4}</p></LegalBlock>
            <LegalBlock title={tr.privacy5Title}><p>{tr.privacy5}</p></LegalBlock>
            <LegalBlock title={tr.privacy6Title}><p>{tr.privacy6}</p></LegalBlock>
            <LegalBlock title={tr.privacy7Title}>
              <p>
                {tr.privacy7A}{" "}
                <span className="text-white">black42@black42.eu</span>
                {tr.privacy7B}
              </p>
            </LegalBlock>
            <LegalBlock title={tr.privacy8Title}><p>{tr.privacy8}</p></LegalBlock>
            <p className="text-white/50 text-xs">{tr.privacyUpdated}</p>
          </div>
        </section>

        <hr className="border-white/10 mb-24" />

        {/* ═══ Terms of Use ═══ */}
        <section
          ref={(el) => { sectionRefs.current.terms = el; }}
          id="terms"
          className="mb-24"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-10">
            {tr.termsTitle}
          </h1>

          <div className="space-y-8 text-sm leading-relaxed text-white/75">
            <LegalBlock title={tr.terms1Title}><p>{tr.terms1}</p></LegalBlock>
            <LegalBlock title={tr.terms2Title}><p>{tr.terms2}</p></LegalBlock>
            <LegalBlock title={tr.terms3Title}><p>{tr.terms3}</p></LegalBlock>
            <LegalBlock title={tr.terms4Title}><p>{tr.terms4}</p></LegalBlock>
            <LegalBlock title={tr.terms5Title}><p>{tr.terms5}</p></LegalBlock>
            <LegalBlock title={tr.terms6Title}><p>{tr.terms6}</p></LegalBlock>
            <LegalBlock title={tr.terms7Title}><p>{tr.terms7}</p></LegalBlock>
            <p className="text-white/50 text-xs">{tr.termsUpdated}</p>
          </div>
        </section>

        <hr className="border-white/10 mb-24" />

        {/* ═══ Cookie Policy ═══ */}
        <section
          ref={(el) => { sectionRefs.current.cookies = el; }}
          id="cookies"
          className="mb-16"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-10">
            {tr.cookiesTitle}
          </h1>

          <div className="space-y-8 text-sm leading-relaxed text-white/75">
            <LegalBlock title={tr.cookies1Title}><p>{tr.cookies1}</p></LegalBlock>

            <LegalBlock title={tr.cookies2Title}>
              <div className="space-y-4">
                <div>
                  <p className="text-white/90 mb-1">{tr.cookies2EssentialTitle}</p>
                  <p>{tr.cookies2Essential}</p>
                </div>
                <div>
                  <p className="text-white/90 mb-1">{tr.cookies2AnalyticsTitle}</p>
                  <p>{tr.cookies2Analytics}</p>
                </div>
              </div>
            </LegalBlock>

            <LegalBlock title={tr.cookies3Title}><p>{tr.cookies3}</p></LegalBlock>
            <LegalBlock title={tr.cookies4Title}><p>{tr.cookies4}</p></LegalBlock>
            <LegalBlock title={tr.cookies5Title}><p>{tr.cookies5}</p></LegalBlock>
            <p className="text-white/50 text-xs">{tr.cookiesUpdated}</p>
          </div>
        </section>

        {/* ── Footer ── */}
        <div className="border-t border-white/10 pt-8 text-center">
          <p className="text-white/40 text-xs tracking-widest uppercase">
            {tr.copyright}
          </p>
        </div>
      </main>
    </div>
  );
}

function LegalBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-white/90 text-xs tracking-[0.2em] uppercase mb-3">{title}</h3>
      {children}
    </div>
  );
}
