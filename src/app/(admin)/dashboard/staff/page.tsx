"use client";

import StaffManagement from "@/components/admin/StaffManagement";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

export default function StaffPage() {
  const { lang } = useLanguage();
  const tr = t[lang].admin;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-xl font-light tracking-[0.3em] uppercase text-white/80 mb-8">
        {tr.pageStaff}
      </h1>
      <StaffManagement />
    </div>
  );
}
