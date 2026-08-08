import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Modal } from "./Modal";
import { PhoneInput } from "./PhoneInput";

const EMPTY_FORM = {
  first_name: "",
  last_name: "",
  phone_primary: "",
  phone_secondary: ""
};

const inputClassName =
  "w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500";

export function StudentFormModal({ mode, initialValues, loading, error, onClose, onSubmit }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialValues) {
      setForm({
        first_name: initialValues.first_name || "",
        last_name: initialValues.last_name || "",
        phone_primary: initialValues.phone_primary || "",
        phone_secondary: initialValues.phone_secondary || ""
      });
      return;
    }

    setForm(EMPTY_FORM);
  }, [initialValues]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal title={mode === "edit" ? t("editStudent") : t("newStudent")} onClose={onClose}>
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
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("primaryPhone")}</span>
            <PhoneInput
              value={form.phone_primary}
              onChange={(value) => setForm((current) => ({ ...current, phone_primary: value }))}
              className={inputClassName}
            />
          </label>
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              {t("secondaryPhone")}
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-400">{t("optional")}</span>
            </span>
            <PhoneInput
              value={form.phone_secondary}
              onChange={(value) => setForm((current) => ({ ...current, phone_secondary: value }))}
              className={inputClassName}
            />
          </label>
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:text-white"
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
