import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { crmApi } from "../api/client";
import { extractApiError } from "../utils/api";
import { formatDays, formatTimeRange } from "../utils/groups";

export function AttendancePage() {
  const { t } = useTranslation();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadGroups = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await crmApi.getGroups();
        if (!isMounted) {
          return;
        }
        setGroups(data);
      } catch (loadError) {
        if (!isMounted) {
          return;
        }
        setGroups([]);
        setError(extractApiError(loadError, t("groupsLoadError")));
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadGroups();

    return () => {
      isMounted = false;
    };
  }, [t]);

  return (
    <section className="space-y-6">
      <div className="glass-card p-6">
        <h2 className="text-3xl font-semibold text-white">{t("attendance_section")}</h2>
        <p className="mt-2 text-sm text-slate-400">{t("attendanceSectionDescription")}</p>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-6 text-slate-400">{t("loading")}</div>
        ) : groups.length ? (
          <>
            <div className="hidden md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-6 py-4">{t("groups")}</th>
                    <th className="px-6 py-4">{t("course")}</th>
                    <th className="px-6 py-4">{t("schedule")}</th>
                    <th className="px-6 py-4 text-right">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((group) => (
                    <tr key={group.id} className="border-t border-white/5 text-slate-200">
                      <td className="px-6 py-4 font-medium text-white">{group.name}</td>
                      <td className="px-6 py-4">{group.course_name}</td>
                      <td className="px-6 py-4">
                        {formatDays(group.days_of_week, t)} · {formatTimeRange(group.start_time, group.end_time)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/groups/${group.id}/attendance`}
                            className="rounded-2xl bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-400"
                          >
                            {t("dailyAttendance")}
                          </Link>
                          <Link
                            to={`/groups/${group.id}/journal`}
                            className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
                          >
                            {t("journal")}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {groups.map((group) => (
                <article key={group.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm uppercase tracking-[0.25em] text-brand-50/60">{group.course_name}</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{group.name}</h3>
                  <p className="mt-3 text-sm text-slate-300">
                    {formatDays(group.days_of_week, t)} · {formatTimeRange(group.start_time, group.end_time)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/groups/${group.id}/attendance`}
                      className="rounded-2xl bg-brand-500 px-4 py-2 text-sm font-medium text-white"
                    >
                      {t("dailyAttendance")}
                    </Link>
                    <Link
                      to={`/groups/${group.id}/journal`}
                      className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200"
                    >
                      {t("journal")}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="p-6 text-slate-400">{t("emptyState")}</div>
        )}
      </div>
    </section>
  );
}
