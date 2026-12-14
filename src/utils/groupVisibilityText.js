import i18n from '../i18n.js'

// Tavallinen funktio (ei komponentti), joten käännös haetaan suoraan i18n-oliosta.
// Kutsuvat komponentit käyttävät useTranslation-hookia, joten ne päivittyvät kielen vaihtuessa.
function groupVisibilityText(visibility) {
  if (visibility === 'public') {
    return i18n.t('visibility.public')
  } else if (visibility === 'private') {
    return i18n.t('visibility.private')
  } else {
    return visibility
  }
}

export default groupVisibilityText