"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

type Props = {
  userName: string;
  userRole: string;
};

export default function StaffNav({ userName, userRole }: Props) {
  const pathname = usePathname();
  const { lang, setLang } = useLanguage();
  const tr = t[lang].admin;

  const links = [
    { href: "/dashboard", label: tr.navLeads },
    ...(userRole === "admin"
      ? [{ href: "/dashboard/staff", label: tr.navStaff }]
      : []),
  ];

  return (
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

      {/* Row 2 — nav links + user */}
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-12">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="text-white/60 text-xs tracking-[0.2em] uppercase font-light hover:text-white transition-colors"
          >
            Black 42
          </Link>

          <div className="flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-xs tracking-widest uppercase transition-colors pb-1 ${
                  pathname === link.href
                    ? "text-white"
                    : "text-white/55 hover:text-white/80"
                }`}
              >
                {link.label}
                {pathname === link.href && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-white" />
                )}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <span className="text-white/55 text-xs tracking-wide">
            {userName}
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-white/55 hover:text-white text-xs tracking-widest uppercase transition-colors"
          >
            {tr.signOut}
          </button>
        </div>
      </div>
    </nav>
  );
}
