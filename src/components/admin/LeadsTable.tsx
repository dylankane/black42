"use client";

import { useState, useEffect, useCallback } from "react";
import StatusBadge from "./StatusBadge";
import LeadDetail from "./LeadDetail";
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

const statusFilters = ["all", "new", "contacted", "qualified", "rejected"];
const sourceFilters = ["all", "form", "agent"];

export default function LeadsTable() {
  const { lang } = useLanguage();
  const tr = t[lang].admin;
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Lead | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 50;

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (sourceFilter !== "all") params.set("source", sourceFilter);
    if (search.trim()) params.set("search", search.trim());
    params.set("page", String(page));
    params.set("limit", String(limit));

    try {
      const res = await fetch(`/api/admin/leads?${params}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads);
        setTotal(data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sourceFilter, search, page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [statusFilter, sourceFilter, search]);

  const handleUpdate = (updated: Lead) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === updated.id ? updated : l))
    );
    setSelected(updated);
  };

  const handleClose = () => {
    setSelected(null);
    fetchLeads();
  };

  // Summary counts
  const counts = {
    total,
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    qualified: leads.filter((l) => l.status === "qualified").length,
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      {/* Summary */}
      <div className="flex gap-6 mb-8">
        <Stat label={tr.statTotal} value={counts.total} />
        <Stat label={tr.statNew} value={counts.new} />
        <Stat label={tr.statContacted} value={counts.contacted} />
        <Stat label={tr.statQualified} value={counts.qualified} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={tr.searchPlaceholder}
          className="bg-transparent border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/30 transition-colors w-64"
        />

        {/* Status filter */}
        <div className="flex gap-1">
          {statusFilters.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`text-[10px] tracking-widest uppercase px-2.5 py-1.5 rounded-lg border transition-colors ${
                statusFilter === s
                  ? "border-white/50 text-white"
                  : "border-white/10 text-white/30 hover:text-white/60"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Source filter */}
        <div className="flex gap-1">
          {sourceFilters.map((s) => (
            <button
              key={s}
              onClick={() => setSourceFilter(s)}
              className={`text-[10px] tracking-widest uppercase px-2.5 py-1.5 rounded-lg border transition-colors ${
                sourceFilter === s
                  ? "border-white/50 text-white"
                  : "border-white/10 text-white/30 hover:text-white/60"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/10">
              <Th>{tr.colName}</Th>
              <Th>{tr.colEmail}</Th>
              <Th>{tr.colInterest}</Th>
              <Th>{tr.colSource}</Th>
              <Th>{tr.colStatus}</Th>
              <Th>{tr.colDate}</Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-white/20 text-xs tracking-widest uppercase">
                  {tr.loading}
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-white/20 text-xs tracking-widest uppercase">
                  {tr.noLeads}
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => setSelected(lead)}
                  className="border-b border-white/5 hover:bg-white/[0.02] cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-white/80">
                    {lead.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-white/50">
                    {lead.email}
                  </td>
                  <td className="px-4 py-3 text-sm text-white/50">
                    {lead.interest}
                  </td>
                  <td className="px-4 py-3 text-xs text-white/30 tracking-widest uppercase">
                    {lead.source}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-white/30">
                    {new Date(lead.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-white/30 hover:text-white/70 text-xs tracking-widest uppercase transition-colors disabled:opacity-20"
          >
            {tr.prev}
          </button>
          <span className="text-white/30 text-xs">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="text-white/30 hover:text-white/70 text-xs tracking-widest uppercase transition-colors disabled:opacity-20"
          >
            {tr.next}
          </button>
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <LeadDetail
          lead={selected}
          onClose={handleClose}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-white/30 text-[10px] tracking-widest uppercase">
        {label}
      </p>
      <p className="text-white/80 text-xl font-light">{value}</p>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-[10px] tracking-widest uppercase text-white/30 font-normal">
      {children}
    </th>
  );
}
