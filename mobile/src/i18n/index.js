import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import ru from "./locales/ru.json";
import uz from "./locales/uz.json";

const LANGUAGE_STORAGE_KEY = "@crm_mobile_language";

const fallbackLanguage = Localization.getLocales?.()[0]?.languageCode || "uz";

i18n.use(initReactI18next).init({
  compatibilityJSON: "v3",
  resources: {
    uz: { translation: uz },
    ru: { translation: ru },
    en: { translation: en },
  },
  lng: fallbackLanguage,
  fallbackLng: "uz",
  interpolation: {
    escapeValue: false,
  },
});

export async function bootstrapLanguage() {
  const storedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (storedLanguage) {
    await i18n.changeLanguage(storedLanguage);
  }
}

export async function setAppLanguage(language) {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export default i18n;
