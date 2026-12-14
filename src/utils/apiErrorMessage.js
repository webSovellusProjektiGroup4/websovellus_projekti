import i18n from '../i18n.js'

// Backend palauttaa virheviestit suomeksi joko tekstinä tai muodossa { message }.
// Suomenkielisessä tilassa näytetään backendin tarkempi viesti (kuten ennen käännöksiä),
// muilla kielillä näytetään käännetty yleisviesti (fallback).
function apiErrorMessage(error, fallback) {
  const serverError = error?.response?.data?.error
  const message = typeof serverError === 'string' ? serverError : serverError?.message

  return i18n.resolvedLanguage === 'fi' && message ? message : fallback
}

export default apiErrorMessage
