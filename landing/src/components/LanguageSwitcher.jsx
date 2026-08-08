import { useTranslation } from "react-i18next";

const LANGUAGES = [
  { code: "uz", label: "Uz" },
  { code: "ru", label: "Ru" },
  { code: "en", label: "En" }
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem("landing-language", language);
  };

  return (
    <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
      {LANGUAGES.map((language) => (
        <button
          key={language.code}
          type="button"
          onClick={() => changeLanguage(language.code)}
          className={`rounded-full px-3 py-1 text-sm font-medium transition ${
            i18n.language === language.code ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-950"
          }`}
        >
          {language.label}
        </button>
      ))}
    </div>
  );
}
