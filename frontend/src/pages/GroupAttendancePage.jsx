import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { crmApi } from "../api/client";
import { extractApiError } from "../utils/api";
import { formatDays, formatTimeRange } from "../utils/groups";
import { isLessonDay } from "../utils/weekdays";

const STATUS_OPTIONS = [
  {
    value: "present",
    labelKey: "present",
    activeClass: "border-emerald-400 bg-emerald-500/20 text-emerald-100",
    inactiveClass: "border-white/10 bg-white/5 text-slate-300 hover:border-emerald-400/60 hover:text-white"
  },
  {
    value: "absent",
    labelKey: "absent",
    activeClass: "border-rose-400 bg-rose-500/20 text-rose-100",
    inactiveClass: "border-white/10 bg-white/5 text-slate-300 hover:border-rose-400/60 hover:text-white"
  },
  {
    value: "late",
    labelKey: "late",
    activeClass: "border-amber-400 bg-amber-500/20 text-amber-100",
    inactiveClass: "border-white/10 bg-white/5 text-slate-300 hover:border-amber-400/60 hover:text-white"
  }
];

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function GroupAttendancePage() {
  const { t } = useTranslation();
  const { groupId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [date, setDate] = useState(searchParams.get("date") || getTodayString());
  const [group, setGroup] = useState(null);
  const [rows, setRows] = useState([]);
  const [expandedNotes, setExpandedNotes] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [isSelectedLessonDay, setIsSelectedLessonDay] = useState(true);
  const [error, setError] = useState("");
  const [rowSaveStates, setRowSaveStates] = useState({});
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const queryDate = searchParams.get("date");
    if (queryDate && queryDate !== date) {
      setDate(queryDate);
    }
  }, [date, searchParams]);

  useEffect(() => {
    let isMounted = true;

    const loadAttendance = async () => {
      setLoading(true);
      setError("");

      try {
        const groupData = await crmApi.getGroup(groupId);
        if (!isMounted) {
          return;
        }
        setGroup(groupData);

        const hasLesson = isLessonDay(date, groupData.days_of_week);
        setIsSelectedLessonDay(hasLesson);

        if (!hasLesson) {
          setRows([]);
          setExpandedNotes(new Set());
          return;
        }

        const data = await crmApi.getAttendanceByGroup(groupId, date);
        if (!isMounted) {
          return;
        }
        setRows(
          data.students.map((student) => ({
            ...student,
            status: student.status || "",
            note: student.note || ""
          }))
        );
        setExpandedNotes(
          new Set(data.students.filter((student) => Boolean(student.note)).map((student) => student.student_id))
        );
      } catch (loadError) {
        if (!isMounted) {
          return;
        }
        setRows([]);
        setIsSelectedLessonDay(true);
        setError(extractApiError(loadError, t("attendanceLoadError")));
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAttendance();

    return () => {
      isMounted = false;
    };
  }, [date, groupId, t]);

  const updateRow = (studentId, nextData) => {
    setRows((currentRows) =>
      currentRows.map((row) => (row.student_id === studentId ? { ...row, ...nextData } : row))
    );
  };

  const toggleNote = (studentId) => {
    setExpandedNotes((currentNotes) => {
      const nextNotes = new Set(currentNotes);
      if (nextNotes.has(studentId)) {
        nextNotes.delete(studentId);
      } else {
        nextNotes.add(studentId);
      }
      return nextNotes;
    });
  };

  const handleDateChange = (event) => {
    const nextDate = event.target.value || getTodayString();
    setDate(nextDate);
    setSearchParams({ date: nextDate });
  };

  const handleStatusChange = async (row, status) => {
    updateRow(row.student_id, { status });
    setError("");
    setToast(null);
    setRowSaveStates((current) => ({ ...current, [row.student_id]: "saving" }));

    try {
      await crmApi.markAttendance({
        group_id: Number(groupId),
        student_id: row.student_id,
        date,
        status,
        note: row.note
      });
      setRowSaveStates((current) => ({ ...current, [row.student_id]: "saved" }));
      window.setTimeout(() => {
        setRowSaveStates((current) => ({ ...current, [row.student_id]: "" }));
      }, 1500);
    } catch (saveError) {
      setRowSaveStates((current) => ({ ...current, [row.student_id]: "error" }));
      setToast({ type: "error", message: extractApiError(saveError, t("attendanceSaveError")) });
    }
  };

  const renderStatusButtons = (row) => (
    <div className="flex flex-wrap gap-2">
      {STATUS_OPTIONS.map((status) => (
        <button
          key={status.value}
          type="button"
          onClick={() => handleStatusChange(row, status.value)}
          className={`rounded-2xl border px-4 py-2 text-sm font-medium transition ${
            row.status === status.value ? status.activeClass : status.inactiveClass
          }`}
        >
          {t(status.labelKey)}
        </button>
      ))}
    </div>
  );

  const renderNoteField = (row) =>
    expandedNotes.has(row.student_id) ? (
      <textarea
        value={row.note}
        onChange={(event) => updateRow(row.student_id, { note: event.target.value })}
        className="mt-3 min-h-20 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500"
        placeholder={t("attendanceNotePlaceholder")}
      />
    ) : null;

  return (
    <div className="space-y-6">
      {toast ? (
        <div
          className={`fixed right-4 top-4 z-50 rounded-2xl border px-5 py-3 text-sm shadow-panel ${
            toast.type === "success"
              ? "border-emerald-400/30 bg-emerald-500/20 text-emerald-100"
              : "border-rose-400/30 bg-rose-500/20 text-rose-100"
          }`}
        >
          {toast.message}
        </div>
      ) : null}

      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link to={`/groups/${groupId}`} className="text-sm text-brand-50/80 transition hover:text-white">
              {t("back")}
            </Link>
            <h2 className="mt-3 text-3xl font-semibold text-white">{t("dailyAttendanceTitle")}</h2>
            {group ? (
              <p className="mt-2 text-sm text-slate-400">
                {group.name} · {formatDays(group.days_of_week, t)} · {formatTimeRange(group.start_time, group.end_time)}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/groups/${groupId}/journal`}
              className="rounded-2xl border border-white/10 px-5 py-3 text-center text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              {t("openJournal")}
            </Link>
            <input
              type="date"
              value={date}
              onChange={handleDateChange}
              className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
              aria-label={t("date")}
            />
          </div>
        </div>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
        {!loading && !isSelectedLessonDay ? (
          <p className="mt-4 text-sm text-amber-300">{t("no_lesson_this_day")}</p>
        ) : null}
      </section>

      <section className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-6 text-slate-400">{t("loading")}</div>
        ) : !isSelectedLessonDay ? (
          <div className="p-6 text-slate-400">{t("no_lesson_this_day")}</div>
        ) : rows.length ? (
          <>
            <div className="hidden md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-6 py-4">{t("student")}</th>
                    <th className="px-6 py-4">{t("status")}</th>
                    <th className="px-6 py-4">{t("note")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.student_id} className="border-t border-white/5 align-top text-slate-200">
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{row.student_name}</p>
                        <p className="mt-1 text-xs text-slate-500">{row.phone_primary || "-"}</p>
                      </td>
                      <td className="px-6 py-4">{renderStatusButtons(row)}</td>
                      <td className="px-6 py-4">
                        {rowSaveStates[row.student_id] ? (
                          <p
                            className={`mb-3 text-xs ${
                              rowSaveStates[row.student_id] === "error"
                                ? "text-rose-300"
                                : rowSaveStates[row.student_id] === "saved"
                                  ? "text-emerald-300"
                                  : "text-slate-400"
                            }`}
                          >
                            {rowSaveStates[row.student_id] === "error"
                              ? t("autosaveError")
                              : rowSaveStates[row.student_id] === "saved"
                                ? t("autosaveSaved")
                                : t("saving")}
                          </p>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => toggleNote(row.student_id)}
                          className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
                        >
                          {expandedNotes.has(row.student_id)
                            ? t("hideNote")
                            : row.note
                              ? t("editNote")
                              : t("addNote")}
                        </button>
                        {renderNoteField(row)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {rows.map((row) => (
                <article key={row.student_id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <h3 className="text-lg font-medium text-white">{row.student_name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{row.phone_primary || "-"}</p>
                  <div className="mt-4">{renderStatusButtons(row)}</div>
                  {rowSaveStates[row.student_id] ? (
                    <p
                      className={`mt-3 text-xs ${
                        rowSaveStates[row.student_id] === "error"
                          ? "text-rose-300"
                          : rowSaveStates[row.student_id] === "saved"
                            ? "text-emerald-300"
                            : "text-slate-400"
                      }`}
                    >
                      {rowSaveStates[row.student_id] === "error"
                        ? t("autosaveError")
                        : rowSaveStates[row.student_id] === "saved"
                          ? t("autosaveSaved")
                          : t("saving")}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => toggleNote(row.student_id)}
                    className="mt-4 rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200"
                  >
                    {expandedNotes.has(row.student_id) ? t("hideNote") : row.note ? t("editNote") : t("addNote")}
                  </button>
                  {renderNoteField(row)}
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="p-6 text-slate-400">{t("attendanceEmptyState")}</div>
        )}
      </section>
    </div>
  );
}
