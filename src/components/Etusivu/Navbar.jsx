import { NavLink, useNavigate } from 'react-router-dom'
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import { useAuth } from '../../providers/AuthProvider.jsx'
import MovieSearch from '../Movie/MovieSearch.jsx'
import { useTranslation } from 'react-i18next'

const navButtonSx = { px: { xs: 1, sm: 2 }, minWidth: 0 }

function Navbar() {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()

  // Vaihtaa kielen suomen ja englannin välillä. Valinta tallentuu selaimeen.
  const isFinnish = i18n.resolvedLanguage === 'fi'
  const toggleLanguage = () => i18n.changeLanguage(isFinnish ? 'en' : 'fi')

  const { user, logout } = useAuth()
  const handleSearch = async (query) => {
    const trimmed = query.trim()
    navigate(trimmed ? `/?search=${encodeURIComponent(trimmed)}` : '/')
  }

  return (
    <AppBar position="sticky">
      {/* Puhelimessa palkki jakautuu kahdelle riville: ylhäällä logo ja linkit,
          alhaalla haku ja kirjautumisnapit. Leveällä näytöllä kaikki on yhdellä rivillä. */}
      <Toolbar sx={{ flexWrap: 'wrap', rowGap: 1, py: { xs: 1, sm: 0 } }}>
        <Box
          component={NavLink}
          to="/"
          sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: { xs: 1, sm: 3 }, color: 'inherit', textDecoration: 'none' }}
        >
          <Box component="img" src="/logo.svg" alt={t('nav.logoAlt')} sx={{ height: 40, width: 40 }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold', display: { xs: 'none', sm: 'block' } }}>
            {t('nav.appName')}
          </Typography>
        </Box>

        <Button component={NavLink} to="/" color="inherit" sx={navButtonSx}>{t('nav.home')}</Button>
        <Button component={NavLink} to="/groups" color="inherit" sx={navButtonSx}>{t('nav.groups')}</Button>
        <Button component={NavLink} to="/lists" color="inherit" sx={navButtonSx}>{t('nav.lists')}</Button>

        {/* Leveällä näytöllä täyttää välin ja työntää haun oikealle.
            Puhelimessa vie koko rivin leveyden, jolloin loput siirtyvät seuraavalle riville. */}
        <Box sx={{ flexGrow: 1, flexBasis: { xs: '100%', sm: 0 } }} />

        {/* Puhelimessa haku täyttää rivin, mutta kapenee niin, että kirjautumisnappi mahtuu viereen.
            Perusleveys 180px pakottaa haun rivinvaihdon jälkeiselle riville (0 mahtuisi välielementin viereen). */}
        <Box sx={{ display: 'flex', alignItems: 'center', flex: { xs: '1 1 180px', sm: '0 1 auto' }, minWidth: 0 }}>
          <MovieSearch
            onSearch={handleSearch}
            direction="row"
            label={t('search.labelWithActors')}
            placeholder={t('search.placeholderWithActors')}
          />
        </Box>

        <Button
          color="inherit"
          onClick={toggleLanguage}
          sx={navButtonSx}
          aria-label={t('nav.switchLanguage')}
          title={t('nav.switchLanguage')}
        >
          {isFinnish ? 'EN' : 'FI'}
        </Button>

        {user
          ? (
            <Button color="inherit" onClick={logout} sx={navButtonSx}>
              {t('nav.logout')}
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>
                ({user.username})
              </Box>
            </Button>
          )
          : <>

            <Button color="inherit" onClick={() => navigate('/login')} sx={navButtonSx}>{t('nav.login')}</Button>
            <Button color="inherit" onClick={() => navigate('/register')} sx={navButtonSx}>{t('nav.register')}</Button>

          </>
        }

      </Toolbar>
    </AppBar>
  )
}

export default Navbar
