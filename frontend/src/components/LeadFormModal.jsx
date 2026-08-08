import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Modal } from "./Modal";
import { PhoneInput } from "./PhoneInput";

const EMPTY_FORM = {
  first_name: "",
  last_name: "",
  phone: "",
  interested_course: "",
  message: "",
  status: "new",
  notes: ""
};

const inputClassName =
  "w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500";
const textareaClassName =
  "min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500";

export function LeadFormModal({ loading, error, onClose, onSubmit }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal title={t("newLead")} onClose={onClose} width="max-w-3xl">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("firstNameLabel")}</span>
            <input
              type="text"
              value={form.first_name}
              onChange={(event) => setForm((current) => ({ ...current, first_name: event.target.value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("lastNameLabel")}</span>
            <input
              type="text"
              value={form.last_name}
              onChange={(event) => setForm((current) => ({ ...current, last_name: event.target.value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("phone")}</span>
            <PhoneInput
              value={form.phone}
              onChange={(value) => setForm((current) => ({ ...current, phone: value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("interestedCourse")}</span>
            <input
              type="text"
              value={form.interested_course}
              onChange={(event) => setForm((current) => ({ ...current, interested_course: event.target.value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm text-slate-300">{t("message")}</span>
            <textarea
              value={form.message}
              onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
              className={textareaClassName}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("status")}</span>
            <select
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
              className={inputClassName}
            >
              <option value="new">{t("leadStatusNew")}</option>
              <option value="contacted">{t("leadStatusContacted")}</option>
              <option value="enrolled">{t("leadStatusEnrolled")}</option>
              <option value="cancelled">{t("leadStatusCancelled")}</option>
            </select>
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm text-slate-300">{t("internalNotes")}</span>
            <textarea
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              className={textareaClassName}
            />
          </label>
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white disabled:opacity-70"
          >
            {loading ? t("saving") : t("save")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
