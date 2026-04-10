"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const companies = [
  {
    id: "mkg",
    name: "MKG Digital",
    description: "A full-service digital agency specialising in brand strategy, web development, and performance marketing. MKG Digital builds ambitious digital presences for ambitious brands.",
    url: "#",
  },
  {
    id: "boceto",
    name: "Boceto",
    description: "A creative design studio focused on visual identity and spatial design. Boceto crafts considered aesthetics that communicate with clarity and intent.",
    url: "#",
  },
  {
    id: "ailabs",
    name: "AI Labs",
    description: "Black 42's research and development arm exploring applied artificial intelligence. AI Labs builds intelligent systems that power the next generation of digital products.",
    url: "#",
  },
  {
    id: "ava10",
    name: "AVA 10",
    description: "A precision data and analytics consultancy. AVA 10 transforms complex data into clear strategic decisions, helping organisations understand what the numbers are really saying.",
    url: "#",
  },
];

export default function CompanyOverlay() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = () => {
    setOpen((v) => !v);
    setExpanded(null);
  };

  return (
    <>
      {/* Chevron — bottom right */}
      <motion.button
        onClick={toggle}
        animate={{ rotate: open ? 0 : 180 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="fixed bottom-9 right-8 z-50 text-white/70 hover:text-white transition-colors"
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </motion.button>

      {/* Slide-up panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 55, damping: 20 }}
            className="fixed bottom-0 left-0 right-0 z-40 overflow-y-auto"
            style={{
              height: "78vh",
              background: "rgba(0,0,0,0.93)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            <div className="flex flex-col min-h-full px-10 py-12">

              {/* Header */}
              <div className="text-center mb-10">
                <h1 className="text-white/80 text-3xl font-light tracking-[0.35em] uppercase">
                  Black 42
                </h1>
                <p className="text-white/40 text-xs tracking-[0.3em] uppercase mt-2">
                  digital solutions
                </p>
              </div>

              {/* Company grid */}
              <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto w-full">
                {companies.map((company) => (
                  <div
                    key={company.id}
                    onClick={() =>
                      setExpanded(expanded === company.id ? null : company.id)
                    }
                    className="border border-white/20 rounded-2xl px-6 py-5 cursor-pointer hover:border-white/40 transition-colors select-none"
                  >
                    <h2 className="text-white/70 text-sm font-light tracking-widest uppercase">
                      {company.name}
                    </h2>

                    <AnimatePresence initial={false}>
                      {expanded === company.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p className="text-white/40 text-xs leading-relaxed mt-4">
                            {company.description}
                          </p>
                          <a
                            href={company.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-block mt-4 text-white/30 hover:text-white/70 text-xs tracking-widest uppercase transition-colors"
                          >
                            visit website →
                          </a>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Bottom icons */}
              <div className="flex justify-center gap-10 mt-auto pt-8 border-t border-white/10">
                {/* Info */}
                <button className="text-white/40 hover:text-white/70 transition-colors">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8h.01" />
                    <line x1="12" y1="12" x2="12" y2="16" />
                  </svg>
                </button>

                {/* User */}
                <button className="text-white/40 hover:text-white/70 transition-colors">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
