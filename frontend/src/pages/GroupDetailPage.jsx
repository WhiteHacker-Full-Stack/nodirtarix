import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";

import { crmApi } from "../api/client";
import { extractApiError } from "../utils/api";
import { formatDays, formatTimeRange } from "../utils/groups";

export function GroupDetailPage() {
  const { t } = useTranslation();
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [students, setStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [actionError, setActionError] = useState("");

  const loadPageData = async () => {
    try {
      const [groupData, groupStudents, studentOptions] = await Promise.all([
        crmApi.getGroup(groupId),
        crmApi.getGroupStudents(groupId),
        crmApi.getStudents()
      ]);
      setGroup(groupData);
      setStudents(groupStudents);
      setAllStudents(studentOptions);
    } catch (_error) {
      setGroup(null);
      setStudents([]);
      setAllStudents([]);
    }
  };

  useEffect(() => {
    loadPageData();
  }, [groupId]);

  const availableStudents = useMemo(() => {
    const enrolledIds = new Set(students.map((student) => student.student_id));
    return allStudents.filter((student) => !enrolledIds.has(student.id));
  }, [allStudents, students]);

  const handleEnroll = async () => {
    if (!selectedStudentId) {
      return;
    }

    setActionError("");

    try {
      await crmApi.enrollStudent(groupId, Number(selectedStudentId));
      setSelectedStudentId("");
      await loadPageData();
    } catch (error) {
      setActionError(extractApiError(error, t("enrollStudentError")));
    }
  };

  const handleUnenroll = async (studentId) => {
    setActionError("");

    try {
      await crmApi.unenrollStudent(groupId, studentId);
      await loadPageData();
    } catch (error) {
      setActionError(extractApiError(error, t("unenrollStudentError")));
    }
  };

  if (!group) {
    return (
      <section className="glass-card p-6">
        <p className="text-slate-400">{t("groupNotFound")}</p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="glass-card p-6">
        <Link to="/groups" className="text-sm text-brand-50/80 transition hover:text-white">
          {t("back")}
        </Link>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-brand-50/60">{group.course_name}</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">{group.name}</h2>
          </div>
          <div className="grid gap-3 text-sm text-slate-300 md:grid-cols-2">
            <p>{formatDays(group.days_of_week, t)}</p>
            <p>{formatTimeRange(group.start_time, group.end_time)}</p>
            <p>{group.monthly_price} {t("currencyUzs")}</p>
            <p>{t("startDateLabel")}: {group.start_date}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/groups/${groupId}/attendance`}
            className="rounded-2xl bg-brand-500 px-4 py-2 text-sm font-medium text-white"
          >
            {t("attendance")}
          </Link>
          <Link
            to={`/groups/${groupId}/journal`}
            className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200"
          >
            {t("journal")}
          </Link>
        </div>
      </section>

      <section className="glass-card p-6">
        <h3 className="text-xl font-semibold text-white">{t("addStudentToGroup")}</h3>
        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <select
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
          >
            <option value="">{t("selectStudent")}</option>
            {availableStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.full_name} {student.phone_primary ? `- ${student.phone_primary}` : ""}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleEnroll}
            className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white"
          >
            {t("addToGroup")}
          </button>
        </div>
        {actionError ? <p className="mt-3 text-sm text-rose-300">{actionError}</p> : null}
      </section>

      <section className="glass-card overflow-hidden">
        <div className="border-b border-white/10 px-6 py-5">
          <h3 className="text-xl font-semibold text-white">{t("enrolledStudents")}</h3>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-6 py-3">{t("fullName")}</th>
                <th className="px-6 py-3">{t("primaryPhone")}</th>
                <th className="px-6 py-3">{t("secondaryPhone")}</th>
                <th className="px-6 py-3">{t("enrolledAt")}</th>
                <th className="px-6 py-3 text-right">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {students.length ? (
                students.map((student) => (
                  <tr key={student.id} className="border-t border-white/5 text-slate-200">
                    <td className="px-6 py-4">{student.full_name}</td>
                    <td className="px-6 py-4">{student.phone_primary || "-"}</td>
                    <td className="px-6 py-4">{student.phone_secondary || "-"}</td>
                    <td className="px-6 py-4">{new Date(student.enrolled_at).toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleUnenroll(student.student_id)}
                        className="rounded-2xl border border-rose-500/30 px-4 py-2 text-sm text-rose-300"
                      >
                        {t("removeFromGroup")}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-6 py-8 text-slate-400" colSpan={5}>
                    {t("noEnrolledStudents")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 p-4 md:hidden">
          {students.length ? (
            students.map((student) => (
              <article key={student.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <h4 className="text-lg font-medium text-white">{student.full_name}</h4>
                <p className="mt-2 text-sm text-slate-400">{student.phone_primary || "-"}</p>
                <p className="text-sm text-slate-500">{student.phone_secondary || "-"}</p>
                <p className="mt-3 text-xs text-slate-500">{new Date(student.enrolled_at).toLocaleString()}</p>
                <button
                  type="button"
                  onClick={() => handleUnenroll(student.student_id)}
                  className="mt-4 w-full rounded-2xl border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
                >
                  {t("removeFromGroup")}
                </button>
              </article>
            ))
          ) : (
            <p className="px-2 py-4 text-slate-400">{t("noEnrolledStudents")}</p>
          )}
        </div>
      </section>
    </div>
  );
}
