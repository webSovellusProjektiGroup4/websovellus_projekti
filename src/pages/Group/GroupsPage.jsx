import { useEffect, useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import groupVisibilityText from '../../utils/groupVisibilityText.js'
import { useAuth } from '../../providers/AuthProvider.jsx'
import CreateGroupButton from '../../components/Group/CreateGroupButton.jsx'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  Container,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material'

function GroupsPage() {
  const { user, loading: authLoading } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  const [groups, setGroups] = useState([])
  const [publicGroups, setPublicGroups] = useState(undefined) //arvoa ei ole määritelty
  const [publicGroupSearch, setPublicGroupSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [publicError, setPublicError] = useState('')

  useEffect(() => {
    // Odotetaan, että kirjautumistila on selvillä ennen omien ryhmien hakua.
    if (authLoading) return

    if (!user) {
      // Kirjautumattomalla käyttäjällä ei ole omia ryhmiä haettavana.
      setGroups([])
      setLoading(false)
      return
    }

    async function fetchGroups() {
      setLoading(true)
      setError('')

      try {
        const response = await axios.get('/api/groups')
        setGroups(response.data.groups)
      } catch {
        setError(t('groups.fetchFailed'))
      } finally {
        setLoading(false)
      }
    }

    fetchGroups()
  }, [authLoading, user]) //riippuvuustaulukko

  async function fetchPublicGroups() {
    setPublicError('')

    try {
      const response = await axios.get('/api/groups/public', {
        params: { search: publicGroupSearch }
      })
      setPublicGroups(response.data.groups)
    } catch {
      setPublicError(t('groups.publicFetchFailed'))
    }
  }

  async function joinGroup(groupId) {
    setPublicError('')

    try {
      await axios.post(`/api/groups/${groupId}/join`)
      navigate(`/groups/${groupId}`)
    } catch {
      setPublicError(t('groups.joinFailed'))
    }
  }

  // Kirjautumisen jälkeen käyttäjä palautetaan takaisin tälle sivulle.
  function goToLogin() {
    navigate('/login', { state: { from: location.pathname } })
  }

  let pageContent

  if (authLoading || loading) {
    pageContent = <Typography role="status">{t('groups.loading')}</Typography>
  } else if (!user) {
    pageContent = (
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Button type="button" variant="contained" onClick={goToLogin}>
          {t('nav.login')}
        </Button>
        <Typography component="span">{t('groups.loginToSee')}</Typography>
      </Stack>
    )
  } else if (error !== '') {
    pageContent = <Alert severity="error" role="alert">{error}</Alert>
  } else if (groups.length === 0) {
    pageContent = <Typography>{t('groups.none')}</Typography>
  } else {
    pageContent = (
      <List disablePadding>
        {groups.map((group) => (
          <ListItem key={group.id} disablePadding>
            <ListItemText
              primary={
                <Link component={RouterLink} to={`/groups/${group.id}`}>
                  {group.name}
                </Link>
              }
              secondary={groupVisibilityText(group.visibility)}
            />
          </ListItem>
        ))}
      </List>
    )
  }

  return (
    <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
      <Stack spacing={4}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
            gap: 4,
            alignItems: 'start'
          }}
        >
        <section>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mb: 2, alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Typography variant="h4" component="h1">
              {t('groups.pageTitle')}
            </Typography>
            <CreateGroupButton />
          </Stack>
          {pageContent}
        </section>

        <section>
          <Typography variant="h5" component="h2" gutterBottom>
            {t('groups.publicTitle')}
          </Typography>

          <Paper
            component="form"
            onSubmit={(event) => {
              event.preventDefault()
              fetchPublicGroups()
            }}
            sx={{ p: 2 }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <TextField
                name="public-group"
                label={t('groups.searchPublic')}
                value={publicGroupSearch}
                onChange={(event) => setPublicGroupSearch(event.target.value)}
                fullWidth
              />
              <Button type="submit" variant="contained">
                {t('search.button')}
              </Button>
            </Stack>
          </Paper>

          {publicError && (
            <Alert severity="error" role="alert" sx={{ mt: 2 }}>
              {publicError}
            </Alert>
          )}
          {/* Tulokset näytetään vasta ensimmäisen haun jälkeen. */}
          {publicGroups !== undefined && (
            publicGroups.length === 0 ? (
              <Typography sx={{ mt: 2 }}>
                {t('groups.noPublic')}
              </Typography>
            ) : (
              <List>
                {publicGroups.map((group) => (
                  <ListItem
                    key={group.id}
                    divider
                    secondaryAction={
                      group.is_member
                        ? null
                        : user
                          ? (
                            <Button
                              type="button"
                              onClick={() => joinGroup(group.id)}
                            >
                              {t('groups.join')}
                            </Button>
                          )
                          : (
                            <Button type="button" onClick={goToLogin}>
                              {t('groups.loginToJoin')}
                            </Button>
                          )
                    }
                  >
                    <ListItemText
                      primary={
                        group.is_member
                          ? (
                            <Link
                              component={RouterLink}
                              to={`/groups/${group.id}`}
                            >
                              {group.name}
                            </Link>
                          )
                          : group.name
                      }
                      secondary={`${t('groups.memberCount', { count: Number(group.member_count) })}${group.is_member ? t('groups.youAreMember') : ''}`}
                    />
                  </ListItem>
                ))}
              </List>
            )
          )}
        </section>
        </Box>

        <Button
          type="button"
          variant="outlined"
          onClick={() => navigate('/')}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('common.backToHome')}
        </Button>
      </Stack>
    </Container>
  )
}

export default GroupsPage
