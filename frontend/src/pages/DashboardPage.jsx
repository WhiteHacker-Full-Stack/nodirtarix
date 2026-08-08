import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { crmApi } from "../api/client";
import { StatCard } from "../components/StatCard";
import { formatWeekdayLabel, formatDashboardDate } from "../utils/date";
import { formatCurrencyUzs } from "../utils/format";

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const data = await crmApi.getDashboard();
        if (isMounted) {
          setDashboard(data);
          setError("");
        }
      } catch (_error) {
        if (isMounted) {
          setError(t("dashboardLoadError"));
        }
      }
    };

    loadDashboard();
    const intervalId = window.setInterval(loadDashboard, REFRESH_INTERVAL_MS);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [t]);

  const todayClasses = dashboard?.today?.classes || [];
  const stats = dashboard?.stats || {
    total_groups: 0,
    active_groups: 0,
    total_students: 0,
    active_students: 0
  };
  const greetingWeekday = dashboard?.today?.weekday ? formatWeekdayLabel(dashboard.today.weekday, t) : t("today");
  const greetingDate = dashboard?.today?.date ? formatDashboardDate(dashboard.today.date, i18n.language) : "";

  return (
    <div className="space-y-6">
      <section className="glass-card p-6">
        <p className="text-sm uppercase tracking-[0.35em] text-brand-50/60">{t("dashboard")}</p>
        <h2 className="mt-4 text-3xl font-semibold text-white">
          {t("dashboardGreeting", { weekday: greetingWeekday })}
          {greetingDate ? `, ${greetingDate}` : ""}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-300">{t("dashboardSubtitle")}</p>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-semibold text-white">{t("todayClasses")}</h3>
            <p className="mt-1 text-sm text-slate-400">{t("todayClassesHint")}</p>
          </div>
        </div>

        {todayClasses.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {todayClasses.map((item) => (
              <Link
                key={item.group_id}
                to={`/groups/${item.group_id}/attendance?date=${dashboard.today.date}`}
                className="glass-card block p-5 shadow-panel transition hover:-translate-y-0.5 hover:border-white/20"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-brand-50/60">
                      {item.start_time} - {item.end_time}
                    </p>
                    <h4 className="mt-3 text-2xl font-semibold text-white">{item.group_name}</h4>
                    <p className="mt-2 text-slate-300">{item.course_name}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      item.attendance_marked
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {item.attendance_marked ? t("attendanceMarked") : t("attendanceNotMarked")}
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                  <span className="text-sm text-slate-400">{t("studentCount")}</span>
                  <span className="text-lg font-semibold text-white">{item.student_count}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 text-center text-slate-400">{t("noClassesToday")}</div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-2xl font-semibold text-white">{t("financeSummary")}</h3>
          <p className="mt-1 text-sm text-slate-400">{dashboard?.current_month?.label || ""}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label={t("totalExpected")} value={formatCurrencyUzs(dashboard?.current_month?.total_expected || 0, t)} />
          <StatCard
            label={`${t("teacherShare")} (${dashboard?.current_month?.split_percentage || 0}%)`}
            value={formatCurrencyUzs(dashboard?.current_month?.teacher_share || 0, t)}
            accent="from-cyan-500 to-emerald-400"
          />
          <StatCard
            label={`${t("ownerShare")} (${100 - Number(dashboard?.current_month?.split_percentage || 0)}%)`}
            value={formatCurrencyUzs(dashboard?.current_month?.owner_share || 0, t)}
            accent="from-amber-500 to-orange-400"
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card p-5">
          <p className="text-sm text-slate-400">{t("groups")}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{stats.total_groups}</p>
          <p className="mt-2 text-xs text-slate-500">{t("activeValue", { count: stats.active_groups })}</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm text-slate-400">{t("activeGroups")}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{stats.active_groups}</p>
          <p className="mt-2 text-xs text-slate-500">{t("totalValue", { count: stats.total_groups })}</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm text-slate-400">{t("students")}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{stats.active_students}</p>
          <p className="mt-2 text-xs text-slate-500">{t("totalValue", { count: stats.total_students })}</p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm text-slate-400">{t("newLeads")}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{dashboard?.new_leads_count || 0}</p>
          <p className="mt-2 text-xs text-slate-500">{t("todayTracking")}</p>
        </div>
      </section>
    </div>
  );
}
