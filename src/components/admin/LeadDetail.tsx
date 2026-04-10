"use client";

import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

type Lead = {
  id: string;
  name: string;
  email: string;
  companyName: string | null;
  companyUrl: string | null;
  interest: string;
  message: string | null;
  budgetRange: string | null;
  timeline: string | null;
  source: string;
  sessionId: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  lead: Lead;
  onClose: () => void;
  onUpdate: (lead: Lead) => void;
};

const statuses = ["new", "contacted", "qualified", "rejected"];

export default function LeadDetail({ lead, onClose, onUpdate }: Props) {
  const { lang } = useLanguage();
  const tr = t[lang].admin;
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes: notes || null }),
      });
      if (res.ok) {
        const updated = await res.json();
        onUpdate(updated);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(tr.deleteConfirm)) return;
    await fetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
    onClose();
  };

  const date = new Date(lead.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
      <div
        className="w-full max-w-lg border border-white/10 rounded-xl bg-black p-6 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-white text-lg font-light tracking-wide">
              {lead.name}
            </h2>
            <p className="text-white/40 text-xs mt-1">{date}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/30 hover:text-white/70 transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Info grid */}
        <div className="space-y-4 mb-6">
          <Row label={tr.rowEmail} value={lead.email} />
          <Row label={tr.rowInterest} value={lead.interest} />
          <Row label={tr.rowSource} value={lead.source} />
          {lead.companyName && <Row label={tr.rowCompany} value={lead.companyName} />}
          {lead.companyUrl && <Row label={tr.rowWebsite} value={lead.companyUrl} isLink />}
          {lead.message && <Row label={tr.rowMessage} value={lead.message} />}
          {lead.budgetRange && <Row label={tr.rowBudget} value={lead.budgetRange} />}
          {lead.timeline && <Row label={tr.rowTimeline} value={lead.timeline} />}
          {lead.sessionId && (
            <Row label={tr.rowSession} value={lead.sessionId} mono />
          )}
        </div>

        {/* Status */}
        <div className="mb-4">
          <label className="text-white/40 text-xs tracking-widest uppercase block mb-2">
            {tr.statusLabel}
          </label>
          <div className="flex gap-2">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-lg border transition-colors ${
                  status === s
                    ? "border-white/60 text-white"
                    : "border-white/10 text-white/30 hover:border-white/30 hover:text-white/60"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="mb-6">
          <label className="text-white/40 text-xs tracking-widest uppercase block mb-2">
            {tr.notesLabel}
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/30 transition-colors resize-none"
            placeholder={tr.notesPlaceholder}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleDelete}
            className="text-white/20 hover:text-red-400/60 text-xs tracking-widest uppercase transition-colors"
          >
            {tr.delete}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="border border-white/40 rounded-lg px-6 py-2 text-xs tracking-widest uppercase text-white/70 hover:text-white hover:border-white/70 transition-colors disabled:opacity-30"
          >
            {saving ? tr.saving : tr.save}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  isLink,
  mono,
}: {
  label: string;
  value: string;
  isLink?: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-white/30 text-xs tracking-widest uppercase mb-0.5">
        {label}
      </p>
      {isLink ? (
        <a
          href={value.startsWith("http") ? value : `https://${value}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-white/70 hover:text-white text-sm underline underline-offset-2 transition-colors"
        >
          {value}
        </a>
      ) : (
        <p
          className={`text-white/70 text-sm leading-relaxed ${
            mono ? "font-mono text-xs" : ""
          }`}
        >
          {value}
        </p>
      )}
    </div>
  );
}
