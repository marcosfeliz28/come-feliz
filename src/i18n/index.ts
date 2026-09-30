import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import type { Locale } from '../lib/types';
import { en } from './en';
import { es } from './es';

export type LanguageSetting = 'system' | Locale;

export function systemLocale(): Locale {
  const code = getLocales()[0]?.languageCode?.toLowerCase();
  return code === 'en' ? 'en' : 'es';
}

export function resolveLocale(setting: LanguageSetting): Locale {
  return setting === 'system' ? systemLocale() : setting;
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: systemLocale(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export function setLanguage(setting: LanguageSetting) {
  const locale = resolveLocale(setting);
  if (i18n.language !== locale) i18n.changeLanguage(locale);
}

export const currentLocale = (): Locale => (i18n.language === 'en' ? 'en' : 'es');

export default i18n;
