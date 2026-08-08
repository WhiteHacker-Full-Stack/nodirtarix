import { useDeferredValue, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { crmApi } from "../api/client";
import { StudentFormModal } from "../components/StudentFormModal";
import { extractApiError } from "../utils/api";

export function StudentsPage() {
  const { t } = useTranslation();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const deferredSearch = useDeferredValue(search);

  const loadStudents = async (query = "") => {
    try {
      const data = await crmApi.getStudents(query);
      setStudents(data);
    } catch (_error) {
      setStudents([]);
    }
  };

  useEffect(() => {
    loadStudents(deferredSearch);
  }, [deferredSearch]);

  const openCreateModal = () => {
    setEditingStudent(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
    setFormError("");
  };

  const handleSubmit = async (payload) => {
    setFormLoading(true);
    setFormError("");

    try {
      if (editingStudent) {
        await crmApi.updateStudent(editingStudent.id, payload);
      } else {
        await crmApi.createStudent(payload);
      }
      closeModal();
      await loadStudents(deferredSearch);
    } catch (error) {
      setFormError(extractApiError(error, t("studentSaveError")));
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (studentId) => {
    await crmApi.deleteStudent(studentId);
    await loadStudents(deferredSearch);
  };

  return (
    <>
      <section className="glass-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">{t("students")}</h2>
            <p className="mt-2 text-sm text-slate-400">{t("studentsDescription")}</p>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none focus:border-brand-500"
              placeholder={t("search")}
            />
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white"
            >
              {t("newStudent")}
            </button>
          </div>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-6 py-3">{t("fullName")}</th>
                <th className="px-6 py-3">{t("primaryPhone")}</th>
                <th className="px-6 py-3">{t("secondaryPhone")}</th>
                <th className="px-6 py-3">{t("groups")}</th>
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
                    <td className="px-6 py-4">{student.active_groups_count}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(student)}
                          className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200"
                        >
                          {t("edit")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student.id)}
                          className="rounded-xl border border-rose-500/30 px-3 py-2 text-xs text-rose-300"
                        >
                          {t("delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-6 py-8 text-slate-400" colSpan={5}>
                    {t("emptyState")}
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
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-medium text-white">{student.full_name}</h3>
                    <p className="mt-1 text-sm text-slate-400">{student.phone_primary || "-"}</p>
                    <p className="text-sm text-slate-500">{student.phone_secondary || "-"}</p>
                  </div>
                  <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs text-brand-50">
                    {t("groupsCount", { count: student.active_groups_count })}
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(student)}
                    className="flex-1 rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-200"
                  >
                    {t("edit")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(student.id)}
                    className="flex-1 rounded-2xl border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
                  >
                    {t("delete")}
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p className="px-2 py-4 text-slate-400">{t("emptyState")}</p>
          )}
        </div>
      </section>

      {isModalOpen ? (
        <StudentFormModal
          mode={editingStudent ? "edit" : "create"}
          initialValues={editingStudent}
          loading={formLoading}
          error={formError}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  );
}
