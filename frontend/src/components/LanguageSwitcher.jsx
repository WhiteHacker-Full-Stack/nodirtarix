import { useTranslation } from "react-i18next";

import { authApi, authStorage } from "../api/client";

const LANGUAGES = [
  { code: "uz", label: "O'zbek" },
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const handleChange = async (language) => {
    await i18n.changeLanguage(language);
    localStorage.setItem("language", language);

    if (authStorage.access) {
      authApi.updateProfile({ preferred_language: language }).catch(() => undefined);
    }
  };

  return (
    <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
      {LANGUAGES.map((language) => (
        <button
          key={language.code}
          type="button"
          onClick={() => handleChange(language.code)}
          className={`rounded-full px-3 py-1 text-sm transition ${
            i18n.language === language.code ? "bg-brand-500 text-white" : "text-slate-300 hover:text-white"
          }`}
        >
          {language.label}
        </button>
      ))}
    </div>
  );
}
