import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-card max-w-md p-8 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">{t("notFoundTitle")}</h1>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-full bg-brand-500 px-5 py-3 font-medium text-white"
        >
          {t("backToDashboard")}
        </Link>
      </div>
    </div>
  );
}
