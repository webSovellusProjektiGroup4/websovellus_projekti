import { useState } from 'react'
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom'
import { Alert, Button, Container, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { useAuth } from '../../providers/AuthProvider.jsx'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../utils/apiErrorMessage.js'

function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { register, login } = useAuth()
  const location = useLocation()
  const from = location.state?.from ?? '/'
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()

    if (e.target.password.value !== e.target.secondpassword.value) {
      setError(t('auth.passwordsDontMatch'))
      return
    }

    setError('')
    try {
      await register(e.target.username.value, e.target.password.value)
      await login(e.target.username.value, e.target.password.value)
      navigate(from, { replace: true })
    } catch (err) {
      // backend palauttaa virheen joko tekstinä tai objektina { message }
      setError(apiErrorMessage(err, t('auth.registerFailed')))
    }
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {t('auth.registerTitle')}
        </Typography>

        <Stack component="form" onSubmit={submit} spacing={2}>
          <TextField name="username" label={t('auth.username')} required autoComplete="username" />
          <TextField name="password" label={t('auth.password')} type="password" required autoComplete="new-password" />
          <TextField name="secondpassword" label={t('auth.passwordAgain')} type="password" required autoComplete="new-password" />

          {error && <Alert severity="error">{error}</Alert>}

          <Button type="submit" variant="contained">
            {t('auth.registerButton')}
          </Button>
          <Button type="button" onClick={() => navigate('/', { replace: true })}>
            {t('home.backToHome')}
          </Button>

          <Link component={RouterLink} to="/login" state={{ from }} sx={{ textAlign: 'center' }}>
            {t('auth.hasAccount')}
          </Link>
        </Stack>
      </Paper>
    </Container>
  )
}

export default RegisterPage
