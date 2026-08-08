import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Modal } from "./Modal";

const STATUS_OPTIONS = [
  { value: "new", labelKey: "leadStatusNew" },
  { value: "contacted", labelKey: "leadStatusContacted" },
  { value: "enrolled", labelKey: "leadStatusEnrolled" },
  { value: "cancelled", labelKey: "leadStatusCancelled" }
];

export function LeadDetailModal({
  lead,
  groups,
  statusSaving,
  noteSaveState,
  enrollLoading,
  actionError,
  onClose,
  onStatusChange,
  onNotesChange,
  onDelete,
  onEnroll
}) {
  const { t } = useTranslation();
  const [selectedGroupId, setSelectedGroupId] = useState("");

  useEffect(() => {
    setSelectedGroupId("");
  }, [lead?.id]);

  const noteStatusLabel =
    noteSaveState === "saving" ? t("saving") : noteSaveState === "saved" ? t("noteSaved") : t("noteAutosave");

  return (
    <Modal title={t("leadDetailTitle")} onClose={onClose} width="max-w-3xl">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
        <section className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-400">{t("fullName")}</p>
            <h3 className="mt-2 text-2xl font-semibold text-white">{lead.full_name}</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">{t("phone")}</p>
              <p className="mt-2 text-lg text-white">{lead.phone}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">{t("interestedCourse")}</p>
              <p className="mt-2 text-lg text-white">{lead.interested_course}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-400">{t("message")}</p>
            <p className="mt-2 text-slate-200">{lead.message || t("noMessage")}</p>
          </div>
        </section>

        <section className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("status")}</span>
            <select
              value={lead.status}
              onChange={(event) => onStatusChange(event.target.value)}
              disabled={statusSaving}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("internalNotes")}</span>
            <textarea
              value={lead.notes}
              onChange={(event) => onNotesChange(event.target.value)}
              className="min-h-36 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
              placeholder={t("internalNotesPlaceholder")}
            />
            <p className="mt-2 text-xs text-slate-500">{noteStatusLabel}</p>
          </label>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-300">{t("enrollToGroup")}</p>
            <div className="mt-3 flex flex-col gap-3">
              <select
                value={selectedGroupId}
                onChange={(event) => setSelectedGroupId(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
              >
                <option value="">{t("selectGroup")}</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} - {group.course_name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedGroupId || enrollLoading}
                onClick={() => onEnroll(Number(selectedGroupId))}
                className="rounded-2xl bg-brand-500 px-4 py-3 text-sm font-medium text-white disabled:opacity-60"
              >
                {enrollLoading ? t("enrolling") : t("enrollToGroup")}
              </button>
            </div>
          </div>

          {actionError ? <p className="text-sm text-rose-300">{actionError}</p> : null}

          <div className="flex justify-between gap-3">
            <button
              type="button"
              onClick={() => onDelete(lead.id)}
              className="rounded-2xl border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
            >
              {t("delete")}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300"
            >
              {t("close")}
            </button>
          </div>
        </section>
      </div>
    </Modal>
  );
}
