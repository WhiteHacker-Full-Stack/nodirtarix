import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { crmApi } from "../api/client";
import { GroupFormModal } from "../components/GroupFormModal";
import { extractApiError } from "../utils/api";
import { formatDays, formatTimeRange } from "../utils/groups";

function formatPrice(value) {
  return new Intl.NumberFormat("uz-UZ").format(Number(value || 0));
}

export function GroupsPage() {
  const { t } = useTranslation();
  const [groups, setGroups] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const loadGroups = async () => {
    try {
      const data = await crmApi.getGroups();
      setGroups(data);
    } catch (_error) {
      setGroups([]);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const openCreateModal = () => {
    setEditingGroup(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (group) => {
    setEditingGroup(group);
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingGroup(null);
    setFormError("");
    setIsModalOpen(false);
  };

  const handleSubmit = async (payload) => {
    setFormLoading(true);
    setFormError("");

    try {
      if (editingGroup) {
        await crmApi.updateGroup(editingGroup.id, payload);
      } else {
        await crmApi.createGroup(payload);
      }
      closeModal();
      await loadGroups();
    } catch (error) {
      setFormError(extractApiError(error, t("groupSaveError")));
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (groupId) => {
    await crmApi.deleteGroup(groupId);
    await loadGroups();
  };

  return (
    <>
      <section className="space-y-6">
        <div className="glass-card flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">{t("groups")}</h2>
            <p className="mt-2 text-sm text-slate-400">{t("groupsDescription")}</p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white"
          >
            {t("newGroup")}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groups.length ? (
            groups.map((group) => (
              <article key={group.id} className="glass-card p-5 shadow-panel">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-brand-50/60">{group.course_name}</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">{group.name}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">
                    {t("studentCountValue", { count: group.student_count })}
                  </span>
                </div>

                <div className="mt-6 space-y-3 text-sm text-slate-300">
                  <p>
                    <span className="text-slate-500">{t("days")}:</span> {formatDays(group.days_of_week, t)}
                  </p>
                  <p>
                    <span className="text-slate-500">{t("time")}:</span> {formatTimeRange(group.start_time, group.end_time)}
                  </p>
                  <p>
                    <span className="text-slate-500">{t("price")}:</span> {formatPrice(group.monthly_price)} {t("currencyUzs")}
                  </p>
                  <p>
                    <span className="text-slate-500">{t("startDateLabel")}:</span> {group.start_date}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    to={`/groups/${group.id}`}
                    className="rounded-2xl bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15"
                  >
                    {t("details")}
                  </Link>
                  <Link
                    to={`/groups/${group.id}/attendance`}
                    className="rounded-2xl bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-400"
                  >
                    {t("attendance")}
                  </Link>
                  <Link
                    to={`/groups/${group.id}/journal`}
                    className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
                  >
                    {t("journal")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEditModal(group)}
                    className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200"
                  >
                    {t("edit")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(group.id)}
                    className="rounded-2xl border border-rose-500/30 px-4 py-2 text-sm text-rose-300"
                  >
                    {t("delete")}
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="glass-card p-6 text-slate-400">{t("emptyState")}</div>
          )}
        </div>
      </section>

      {isModalOpen ? (
        <GroupFormModal
          mode={editingGroup ? "edit" : "create"}
          initialValues={editingGroup}
          loading={formLoading}
          error={formError}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  );
}
