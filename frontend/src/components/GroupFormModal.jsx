import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { DAYS_OF_WEEK } from "../utils/groups";
import { Modal } from "./Modal";
import { PriceInput } from "./PriceInput";

const EMPTY_FORM = {
  name: "",
  course_name: "",
  monthly_price: "",
  days_of_week: [],
  start_time: "",
  end_time: "",
  start_date: "",
  is_active: true
};

const inputClassName =
  "w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500";

export function GroupFormModal({ mode, initialValues, loading, error, onClose, onSubmit }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialValues) {
      setForm({
        name: initialValues.name || "",
        course_name: initialValues.course_name || "",
        monthly_price: String(initialValues.monthly_price || "").split(".")[0],
        days_of_week: initialValues.days_of_week || [],
        start_time: initialValues.start_time ? String(initialValues.start_time).slice(0, 5) : "",
        end_time: initialValues.end_time ? String(initialValues.end_time).slice(0, 5) : "",
        start_date: initialValues.start_date || "",
        is_active: initialValues.is_active ?? true
      });
      return;
    }

    setForm(EMPTY_FORM);
  }, [initialValues]);

  const toggleDay = (day) => {
    setForm((current) => ({
      ...current,
      days_of_week: current.days_of_week.includes(day)
        ? current.days_of_week.filter((item) => item !== day)
        : [...current.days_of_week, day]
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      monthly_price: Number(form.monthly_price),
      days_of_week: form.days_of_week
    });
  };

  return (
    <Modal title={mode === "edit" ? t("editGroup") : t("newGroup")} onClose={onClose} width="max-w-3xl">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("groupNameLabel")}</span>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("courseNameLabel")}</span>
            <input
              type="text"
              value={form.course_name}
              onChange={(event) => setForm((current) => ({ ...current, course_name: event.target.value }))}
              className={inputClassName}
              placeholder="IELTS"
              required
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("monthlyPriceLabel")}</span>
            <PriceInput
              value={form.monthly_price}
              onChange={(value) => setForm((current) => ({ ...current, monthly_price: value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("startTimeLabel")}</span>
            <input
              type="time"
              value={form.start_time}
              onChange={(event) => setForm((current) => ({ ...current, start_time: event.target.value }))}
              className={inputClassName}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">{t("endTimeLabel")}</span>
            <input
              type="time"
              value={form.end_time}
              onChange={(event) => setForm((current) => ({ ...current, end_time: event.target.value }))}
              className={inputClassName}
              required
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">{t("startDateLabel")}</span>
          <input
            type="date"
            value={form.start_date}
            onChange={(event) => setForm((current) => ({ ...current, start_date: event.target.value }))}
            className={inputClassName}
            required
          />
        </label>

        <div>
          <p className="mb-3 text-sm text-slate-300">{t("lessonDays")}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DAYS_OF_WEEK.map((day) => (
              <label
                key={day.value}
                className={`rounded-2xl border px-4 py-3 text-sm transition ${
                  form.days_of_week.includes(day.value)
                    ? "border-brand-500 bg-brand-500/10 text-white"
                    : "border-white/10 bg-white/5 text-slate-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={form.days_of_week.includes(day.value)}
                  onChange={() => toggleDay(day.value)}
                  className="sr-only"
                />
                {t(day.labelKey)}
              </label>
            ))}
          </div>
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
