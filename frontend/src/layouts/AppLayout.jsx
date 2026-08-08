import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { authApi, crmApi } from "../api/client";
import { LanguageSwitcher } from "../components/LanguageSwitcher";

const navItems = [
  { to: "/dashboard", key: "dashboard" },
  { to: "/students", key: "students" },
  { to: "/groups", key: "groups" },
  { to: "/attendance", key: "attendance_section" },
  { to: "/finance", key: "finance" },
  { to: "/leads", key: "leads" },
  { to: "/settings", key: "settings" }
];

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [newLeadsCount, setNewLeadsCount] = useState(0);

  useEffect(() => {
    const loadNewLeads = async () => {
      try {
        const leads = await crmApi.getLeads({ status: "new" });
        setNewLeadsCount(leads.length);
      } catch (_error) {
        setNewLeadsCount(0);
      }
    };

    loadNewLeads();
    window.addEventListener("leads:updated", loadNewLeads);

    return () => window.removeEventListener("leads:updated", loadNewLeads);
  }, [location.pathname]);

  useEffect(() => {
    const handleAuthLogout = () => navigate("/login", { replace: true });
    window.addEventListener("auth:logout", handleAuthLogout);

    return () => window.removeEventListener("auth:logout", handleAuthLogout);
  }, [navigate]);

  const handleLogout = () => {
    authApi.logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen px-4 py-6 text-slate-100 md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="glass-card mb-6 flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-brand-50/70">{t("appSubtitle")}</p>
            <h1 className="mt-2 text-2xl font-semibold">{t("appName")}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-accent-400 hover:text-white"
            >
              {t("logout")}
            </button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="glass-card h-fit p-4">
            <nav className="space-y-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `block rounded-2xl px-4 py-3 text-sm transition ${
                      isActive ? "bg-brand-500 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>{t(item.key)}</span>
                    {item.key === "leads" && newLeadsCount > 0 ? (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">
                        {newLeadsCount}
                      </span>
                    ) : null}
                  </span>
                </NavLink>
              ))}
            </nav>
          </aside>

          <main className="space-y-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
