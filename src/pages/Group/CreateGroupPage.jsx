import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import '../Auth/LoginAndRegisterPage.css'
import {
  Alert,
  Button,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../utils/apiErrorMessage.js'

function CreateGroupPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const [name, setName] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    // Poistetaan alun ja lopun välilyönnit, jotta pelkkä välilyönti ei kelpaa nimeksi.
    const cleanName = name.trim()

    if (cleanName === '') {
      setError(t('groups.nameEmpty'))
      return
    }

    setSaving(true)

    try {
      const response = await axios.post('/api/groups', {
        name: cleanName,
        visibility: visibility
      })

      const group = response.data.group

      setSuccess(t('groups.created', { name: group.name }))
      setName('')
    } catch (requestError) {
      setError(apiErrorMessage(requestError, t('groups.createFailed')))
    } finally {
      setSaving(false)
    }
  }

  let buttonText = t('groups.createButton')

  if (saving) {
    buttonText = t('common.saving')
  }

  return (
    <Container className="login-page" maxWidth="sm" sx={{ py: 6 }}>
      <Paper elevation={3} sx={{ p: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {t('groups.createNew')}
        </Typography>

        <Stack component="form" onSubmit={submit} spacing={2}>
          <TextField
            label={t('groups.nameLabel')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel id="group-visibility-label">{t('visibility.label')}</InputLabel>
            <Select
              labelId="group-visibility-label"
              label={t('visibility.label')}
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
            >
              <MenuItem value="private">{t('visibility.private')}</MenuItem>
              <MenuItem value="public">{t('visibility.public')}</MenuItem>
            </Select>
          </FormControl>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button type="submit" variant="contained" disabled={saving}>
              {buttonText}
            </Button>

            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate('/')}
            >
              {t('groups.backToHome')}
            </Button>
          </Stack>

          {error && <Alert severity="error" role="alert">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}
        </Stack>
      </Paper>
    </Container>
  )
}

export default CreateGroupPage