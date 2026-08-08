import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { crmApi } from "../api/client";
import { extractApiError } from "../utils/api";
import { formatCurrencyUzs } from "../utils/format";

function getCurrentMonthString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function FinancePage() {
  const { t } = useTranslation();
  const [month, setMonth] = useState(getCurrentMonthString);
  const [summary, setSummary] = useState(null);
  const [settings, setSettings] = useState(null);
  const [splitPercentage, setSplitPercentage] = useState("50");
  const [error, setError] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  const loadFinance = async (targetMonth) => {
    try {
      const [summaryData, settingsData] = await Promise.all([
        crmApi.getFinanceSummary(targetMonth),
        crmApi.getSettings()
      ]);
      setSummary(summaryData);
      setSettings(settingsData);
      setSplitPercentage(String(settingsData.split_percentage));
      setError("");
    } catch (loadError) {
      setError(extractApiError(loadError, t("financeLoadError")));
      setSummary(null);
    }
  };

  useEffect(() => {
    loadFinance(month);
  }, [month, t]);

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    setSavingSettings(true);
    setSettingsMessage("");
    setError("");

    try {
      const updatedSettings = await crmApi.updateSettings({
        split_percentage: splitPercentage
      });
      setSettings(updatedSettings);
      setSettingsMessage(t("splitSaved"));
      await loadFinance(month);
    } catch (saveError) {
      setError(extractApiError(saveError, t("saveError")));
    } finally {
      setSavingSettings(false);
    }
  };

  const ownerPercentage = summary ? 100 - Number(summary.split_percentage || 0) : 0;

  return (
    <div className="space-y-6">
      <section className="glass-card flex flex-col gap-4 p-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-white">{t("finance")}</h2>
          <p className="mt-2 text-slate-300">{t("financeDescription")}</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
          />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="glass-card p-5 shadow-panel">
          <p className="text-sm text-slate-400">{t("totalExpected")}</p>
          <p className="mt-3 text-3xl font-semibold text-white">
            {formatCurrencyUzs(summary?.total_expected || 0, t)}
          </p>
        </div>
        <div className="glass-card p-5 shadow-panel">
          <p className="text-sm text-slate-400">{t("teacherShare")} ({summary?.split_percentage || 0}%)</p>
          <p className="mt-3 text-3xl font-semibold text-white">
            {formatCurrencyUzs(summary?.teacher_share || 0, t)}
          </p>
        </div>
        <div className="glass-card p-5 shadow-panel">
          <p className="text-sm text-slate-400">{t("ownerLabel")} ({ownerPercentage}%)</p>
          <p className="mt-3 text-3xl font-semibold text-white">
            {formatCurrencyUzs(summary?.owner_share || 0, t)}
          </p>
        </div>
      </section>

      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">{t("splitSectionTitle")}</h3>
            <p className="mt-2 text-sm text-slate-400">{t("splitSectionDescription")}</p>
          </div>

          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSaveSettings}>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={splitPercentage}
              onChange={(event) => setSplitPercentage(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-brand-500"
            />
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-medium text-white disabled:opacity-60"
            >
              {savingSettings ? t("saving") : t("savePercentage")}
            </button>
          </form>
        </div>

        {settings ? (
          <p className="mt-4 text-sm text-slate-400">
            {t("currentSplit", { teacher: settings.split_percentage, owner: settings.owner_percentage })}
          </p>
        ) : null}
        {settingsMessage ? <p className="mt-3 text-sm text-emerald-300">{settingsMessage}</p> : null}
        {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
      </section>

      <section className="glass-card overflow-hidden">
        <div className="border-b border-white/10 px-6 py-5">
          <h3 className="text-xl font-semibold text-white">{t("groupsBreakdown")}</h3>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-6 py-3">{t("group")}</th>
                <th className="px-6 py-3">{t("course")}</th>
                <th className="px-6 py-3">{t("students")}</th>
                <th className="px-6 py-3">{t("price")}</th>
                <th className="px-6 py-3">{t("expected")}</th>
              </tr>
            </thead>
            <tbody>
              {summary?.groups?.length ? (
                summary.groups.map((group) => (
                  <tr key={group.group_id} className="border-t border-white/5 text-slate-200">
                    <td className="px-6 py-4">{group.group_name}</td>
                    <td className="px-6 py-4">{group.course_name}</td>
                    <td className="px-6 py-4">{group.student_count}</td>
                    <td className="px-6 py-4">{formatCurrencyUzs(group.monthly_price, t)}</td>
                    <td className="px-6 py-4">{formatCurrencyUzs(group.expected_revenue, t)}</td>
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
          {summary?.groups?.length ? (
            summary.groups.map((group) => (
              <article key={group.group_id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-medium text-white">{group.group_name}</h4>
                    <p className="mt-1 text-sm text-slate-400">{group.course_name}</p>
                  </div>
                  <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs text-brand-50">
                    {t("studentCountValue", { count: group.student_count })}
                  </span>
                </div>
                <p className="mt-4 text-sm text-slate-400">{t("price")}: {formatCurrencyUzs(group.monthly_price, t)}</p>
                <p className="mt-2 text-sm font-medium text-white">
                  {t("expected")}: {formatCurrencyUzs(group.expected_revenue, t)}
                </p>
              </article>
            ))
          ) : (
            <p className="px-2 py-4 text-slate-400">{t("emptyState")}</p>
          )}
        </div>
      </section>
    </div>
  );
}
