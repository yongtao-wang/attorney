import en from './en.json'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import zh from './zh.json'

const savedLang = localStorage.getItem('language') || 'zh'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    zh: { translation: zh },
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
