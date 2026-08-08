import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";

import { crmApi } from "../api/client";
import { extractApiError } from "../utils/api";
import { formatDays } from "../utils/groups";
import { getMonthLessonDays } from "../utils/weekdays";

const STATUS_META = {
  present: {
    labelKey: "present",
    code: "P",
    className: "bg-emerald-500/20 text-emerald-100 ring-emerald-400/30"
  },
  absent: {
    labelKey: "absent",
    code: "A",
    className: "bg-rose-500/20 text-rose-100 ring-rose-400/30"
  },
  late: {
    labelKey: "late",
    code: "L",
    className: "bg-amber-500/20 text-amber-100 ring-amber-400/30"
  }
};

function getCurrentMonthString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function GroupJournalPage() {
  const { t } = useTranslation();
  const { groupId } = useParams();
  const [month, setMonth] = useState(getCurrentMonthString);
  const [group, setGroup] = useState(null);
  const [journal, setJournal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadJournal = async () => {
      setLoading(true);
      setError("");

      try {
        const [groupData, data] = await Promise.all([
          crmApi.getGroup(groupId),
          crmApi.getAttendanceJournal(groupId, month)
        ]);
        if (!isMounted) {
          return;
        }
        setGroup(groupData);
        setJournal(data);
      } catch (loadError) {
        if (!isMounted) {
          return;
        }
        setGroup(null);
        setJournal(null);
        setError(extractApiError(loadError, t("journalLoadError")));
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadJournal();

    return () => {
      isMounted = false;
    };
  }, [groupId, month, t]);

  const days = useMemo(() => getMonthLessonDays(month, group?.days_of_week || []), [group, month]);

  const rows = useMemo(
    () =>
      (journal?.rows || []).map((row) => ({
        ...row,
        dayMap: new Map(row.days.map((cell) => [cell.date, cell]))
      })),
    [journal]
  );

  const handleExportPdf = async () => {
    setExporting(true);
    setError("");

    try {
      const blob = await crmApi.exportAttendanceJournalPdf(groupId, month);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `journal-${groupId}-${month}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (exportError) {
      setError(extractApiError(exportError, t("journalExportError")));
    } finally {
      setExporting(false);
    }
  };

  const renderStatusCell = (cell) => {
    if (!cell?.status || !STATUS_META[cell.status]) {
      return (
        <span
          className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/5 text-xs font-semibold text-slate-500 ring-1 ring-white/10"
          title={t("noRecord")}
        >
          -
        </span>
      );
    }

    const status = STATUS_META[cell.status];
    return (
      <span
        className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg text-xs font-semibold ring-1 ${
          status.className
        }`}
        title={t(status.labelKey)}
      >
        {status.code}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link to={`/groups/${groupId}`} className="text-sm text-brand-50/80 transition hover:text-white">
              {t("back")}
            </Link>
            <h2 className="mt-3 text-3xl font-semibold text-white">{t("monthlyJournalTitle")}</h2>
            {group ? (
              <p className="mt-2 text-sm text-slate-400">
                {group.name} · {group.course_name} · {formatDays(group.days_of_week, t)}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/groups/${groupId}/attendance`}
              className="rounded-2xl border border-white/10 px-5 py-3 text-center text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              {t("openAttendance")}
            </Link>
            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value || getCurrentMonthString())}
              className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
              aria-label={t("month")}
            />
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exporting || loading || !journal}
              className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting ? t("exportingPdf") : t("exportPdf")}
            </button>
          </div>
        </div>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
      </section>

      <section className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-6 text-slate-400">{t("loading")}</div>
        ) : rows.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-sm text-slate-200">
              <thead>
                <tr className="bg-white/5 text-slate-300">
                  <th className="sticky left-0 z-20 min-w-48 border-b border-r border-white/10 bg-slate-900 px-4 py-3 text-left">
                    {t("student")}
                  </th>
                  {days.map((day) => (
                    <th key={day.date} className="min-w-12 border-b border-white/10 px-3 py-3 text-center">
                      {day.day}
                    </th>
                  ))}
                  <th className="min-w-12 border-b border-white/10 px-3 py-3 text-center">P</th>
                  <th className="min-w-12 border-b border-white/10 px-3 py-3 text-center">A</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.student_id}>
                    <td className="sticky left-0 z-10 border-b border-r border-white/10 bg-slate-950 px-4 py-3">
                      <p className="font-medium text-white">{row.student_name}</p>
                      <p className="mt-1 text-xs text-slate-500">{row.phone_primary || "-"}</p>
                    </td>
                    {days.map((day) => (
                      <td key={day.date} className="border-b border-white/5 px-3 py-3 text-center">
                        {renderStatusCell(row.dayMap.get(day.date))}
                      </td>
                    ))}
                    <td className="border-b border-white/5 px-3 py-3 text-center">{row.summary.present}</td>
                    <td className="border-b border-white/5 px-3 py-3 text-center">{row.summary.absent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-slate-400">{t("journalEmptyState")}</div>
        )}
      </section>

      <section className="glass-card p-4">
        <div className="flex flex-wrap gap-3 text-xs text-slate-300">
          {Object.entries(STATUS_META).map(([statusKey, status]) => (
            <span key={statusKey} className="inline-flex items-center gap-2">
              <span className={`inline-flex h-5 min-w-5 rounded-md ring-1 ${status.className}`} />
              {t(status.labelKey)}
            </span>
          ))}
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex h-5 min-w-5 rounded-md bg-white/5 ring-1 ring-white/10" />
            {t("noRecord")}
          </span>
        </div>
      </section>
    </div>
  );
}
