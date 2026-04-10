"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { t } from "@/lib/i18n/translations";

export default function LoginPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const tr = t[lang].admin;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email: email.toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError(tr.invalidCredentials);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="text-white text-2xl font-light tracking-[0.3em] uppercase">
            Black 42
          </h1>
          <p className="text-white/40 text-xs tracking-[0.2em] uppercase mt-2">
            {tr.login}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {error && (
            <p className="text-red-400/80 text-xs tracking-wide">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-white/40 rounded-lg px-4 py-2.5 text-xs tracking-widest uppercase text-white/70 hover:text-white hover:border-white/70 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {loading ? tr.signingIn : tr.signIn}
          </button>
        </form>

        <div className="text-center mt-8">
          <a
            href="/"
            className="text-white/30 hover:text-white/60 text-xs tracking-widest uppercase transition-colors"
          >
            {tr.backToSite}
          </a>
        </div>
      </div>
    </div>
  );
}
