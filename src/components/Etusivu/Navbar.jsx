import { NavLink, useNavigate } from 'react-router-dom'
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import { useAuth } from '../../providers/AuthProvider.jsx'
import MovieSearch from '../Movie/MovieSearch.jsx'

const navButtonSx = { px: { xs: 1, sm: 2 }, minWidth: 0 }

function Navbar() {
  const navigate = useNavigate()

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
          <Box component="img" src="/logo.svg" alt="Elokuvahaku logo" sx={{ height: 40, width: 40 }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold', display: { xs: 'none', sm: 'block' } }}>
            Elokuvahaku
          </Typography>
        </Box>

        <Button component={NavLink} to="/" color="inherit" sx={navButtonSx}>Etusivu</Button>
        <Button component={NavLink} to="/groups" color="inherit" sx={navButtonSx}>Ryhmät</Button>
        <Button component={NavLink} to="/lists" color="inherit" sx={navButtonSx}>Omat listat</Button>

        {/* Leveällä näytöllä täyttää välin ja työntää haun oikealle.
            Puhelimessa vie koko rivin leveyden, jolloin loput siirtyvät seuraavalle riville. */}
        <Box sx={{ flexGrow: 1, flexBasis: { xs: '100%', sm: 0 } }} />

        {/* Puhelimessa haku täyttää rivin, mutta kapenee niin, että kirjautumisnappi mahtuu viereen.
            Perusleveys 180px pakottaa haun rivinvaihdon jälkeiselle riville (0 mahtuisi välielementin viereen). */}
        <Box sx={{ display: 'flex', alignItems: 'center', flex: { xs: '1 1 180px', sm: '0 1 auto' }, minWidth: 0 }}>
          <MovieSearch
            onSearch={handleSearch}
            direction="row"
            label="Hae elokuvaa tai näyttelijää"
            placeholder="Elokuvan tai näyttelijän nimi..."
          />
        </Box>

        {user
          ? (
            <Button color="inherit" onClick={logout} sx={navButtonSx}>
              Kirjaudu ulos
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>
                ({user.username})
              </Box>
            </Button>
          )
          : <>

            <Button color="inherit" onClick={() => navigate('/login')} sx={navButtonSx}>Kirjaudu</Button>
            <Button color="inherit" onClick={() => navigate('/register')} sx={navButtonSx}>Rekisteröidy</Button>

          </>
        }

      </Toolbar>
    </AppBar>
  )
}

export default Navbar
