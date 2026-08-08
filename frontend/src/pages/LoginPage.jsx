import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { authApi } from "../api/client";
import { LanguageSwitcher } from "../components/LanguageSwitcher";

export function LoginPage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await authApi.login(form);
      if (response.user?.preferred_language) {
        localStorage.setItem("language", response.user.preferred_language);
        await i18n.changeLanguage(response.user.preferred_language);
      }
      navigate("/dashboard");
    } catch (_error) {
      setError(t("loginError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-card hidden p-10 lg:block">
          <p className="text-sm uppercase tracking-[0.35em] text-brand-50/70">NodirTarix</p>
          <h1 className="mt-6 max-w-lg text-5xl font-semibold leading-tight text-white">
            {t("loginHeroTitle")}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            {t("loginHeroSubtitle")}
          </p>
        </section>

        <section className="glass-card p-8 shadow-panel">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">{t("language")}</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">{t("loginTitle")}</h2>
            </div>
            <LanguageSwitcher />
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">{t("email")}</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-brand-500"
                placeholder="teacher@example.com"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">{t("password")}</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-brand-500"
                placeholder="••••••••"
                required
              />
            </label>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-brand-500 to-accent-400 px-4 py-3 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "..." : t("login")}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
