import { useTranslation } from "react-i18next";

export function Modal({ title, children, onClose, width = "max-w-2xl" }) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 py-8 backdrop-blur-sm">
      <div className={`glass-card w-full ${width} overflow-hidden shadow-panel`}>
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-300 transition hover:text-white"
          >
            {t("close")}
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
