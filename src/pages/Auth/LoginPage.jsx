
import { useState } from 'react'
import './LoginAndRegisterPage.css'
import { useAuth } from '../../providers/AuthProvider.jsx'
import { useNavigate,useLocation, Link as RouterLink } from 'react-router-dom'
import {Alert, Button, Container, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../utils/apiErrorMessage.js'



function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { login } = useAuth()
  const location = useLocation()
  const from = location.state?.from ?? '/' 

  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      await login(e.target.username.value, e.target.password.value)
      navigate(from, { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err, t('auth.loginFailed')))
    }
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>

        <Typography variant="h4" component="h1" gutterBottom>
          {t('auth.loginTitle')}
        </Typography>
        <Stack component="form" onSubmit={submit} spacing={2}>

          <TextField name="username" label={t('auth.username')} required autoComplete="username" />
          <TextField name="password" label={t('auth.password')} type="password" required autoComplete="password" />
          <Button type="submit" variant = "contained" >
            {t('auth.loginButton')}
          </Button>

          {/* Näytetään virheilmoitus, jos kirjautuminen epäonnistuu */}
          {error && (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          )}
          <Button type="button" onClick={() => navigate('/', { replace: true })}>
            {t('home.backToHome')}
          </Button>

          <Link component={RouterLink} to="/register" state={{ from }} sx={{ textAlign: 'center' }}>{t('auth.noAccount')}</Link>
        </Stack>
      </Paper>
    </Container>
  )
}

export default LoginPage
