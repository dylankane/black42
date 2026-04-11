"use client";

import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import CookieBanner from "@/components/public/CookieBanner";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      {children}
      <CookieBanner />
    </LanguageProvider>
  );
}
