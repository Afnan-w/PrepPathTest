import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { appConfig } from '../config/app.config';
import en from '../i18n/en.json';
import bn from '../i18n/bn.json';
import ar from '../i18n/ar.json';

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, bn: { translation: bn }, ar: { translation: ar } },
  lng: localStorage.getItem('preppath-lang') ?? 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
    defaultVariables: { appName: appConfig.name },
  },
});

export function setLanguage(lng: string) {
  void i18n.changeLanguage(lng);
  localStorage.setItem('preppath-lang', lng);
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
}

export default i18n;
