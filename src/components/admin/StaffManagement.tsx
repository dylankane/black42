"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

type StaffMember = {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
};

export default function StaffManagement() {
  const { lang } = useLanguage();
  const tr = t[lang].admin;
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("staff");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff");
      if (res.ok) {
        const data = await res.json();
        setStaff(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || tr.staffError);
        return;
      }

      setName("");
      setEmail("");
      setPassword("");
      setRole("staff");
      setShowForm(false);
      fetchStaff();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Staff list */}
      <div className="border border-white/10 rounded-xl overflow-hidden mb-8">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/10">
              <th className="px-4 py-3 text-[10px] tracking-widest uppercase text-white/30 font-normal">
                {tr.colName}
              </th>
              <th className="px-4 py-3 text-[10px] tracking-widest uppercase text-white/30 font-normal">
                {tr.colEmail}
              </th>
              <th className="px-4 py-3 text-[10px] tracking-widest uppercase text-white/30 font-normal">
                {tr.colRole}
              </th>
              <th className="px-4 py-3 text-[10px] tracking-widest uppercase text-white/30 font-normal">
                {tr.colAdded}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-white/20 text-xs tracking-widest uppercase"
                >
                  {tr.loading}
                </td>
              </tr>
            ) : staff.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-white/20 text-xs tracking-widest uppercase"
                >
                  {tr.noStaff}
                </td>
              </tr>
            ) : (
              staff.map((member) => (
                <tr
                  key={member.id}
                  className="border-b border-white/5"
                >
                  <td className="px-4 py-3 text-sm text-white/80">
                    {member.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-white/50">
                    {member.email}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] tracking-widest uppercase text-white/40 border border-white/10 rounded-full px-2.5 py-0.5">
                      {member.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/30">
                    {new Date(member.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add staff button / form */}
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="border border-white/20 rounded-lg px-6 py-2.5 text-xs tracking-widest uppercase text-white/50 hover:text-white hover:border-white/50 transition-colors"
        >
          {tr.addStaff}
        </button>
      ) : (
        <div className="border border-white/10 rounded-xl p-6 max-w-md">
          <h2 className="text-sm font-light tracking-[0.2em] uppercase text-white/60 mb-6">
            {tr.newStaff}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder={tr.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
            />
            <input
              type="email"
              placeholder={tr.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
            />
            <input
              type="password"
              placeholder={tr.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
            />

            <div>
              <label className="text-white/30 text-xs tracking-widest uppercase block mb-2">
                {tr.roleLabel}
              </label>
              <div className="flex gap-2">
                {["staff", "admin"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`text-xs tracking-widest uppercase px-3 py-1.5 rounded-lg border transition-colors ${
                      role === r
                        ? "border-white/60 text-white"
                        : "border-white/10 text-white/30 hover:border-white/30"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-red-400/80 text-xs tracking-wide">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="border border-white/40 rounded-lg px-6 py-2 text-xs tracking-widest uppercase text-white/70 hover:text-white hover:border-white/70 transition-colors disabled:opacity-30"
              >
                {saving ? tr.creating : tr.create}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
                className="text-white/30 hover:text-white/60 text-xs tracking-widest uppercase transition-colors px-4 py-2"
              >
                {tr.cancel}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
