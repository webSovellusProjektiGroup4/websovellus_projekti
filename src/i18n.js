import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import axios from 'axios'
import fi from './locales/fi.json'
import en from './locales/en.json'

i18n
  // Tunnistaa kielen: ensin aiemmin valittu (localStorage), sitten selaimen kieli
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fi: { translation: fi },
      en: { translation: en }
    },
    fallbackLng: 'fi',
    supportedLngs: ['fi', 'en'],
    load: 'languageOnly',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    },
    interpolation: { escapeValue: false }
  })

const updateHtmlLang = (lng) => {
  document.documentElement.lang = lng
}
updateHtmlLang(i18n.resolvedLanguage)
i18n.on('languageChanged', updateHtmlLang)

axios.interceptors.request.use((config) => {
  config.headers['Accept-Language'] = i18n.resolvedLanguage ?? 'fi'
  return config
})

export default i18n
