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

function CreateGroupPage() {
  const navigate = useNavigate()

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
      setError('Ryhmän nimi ei voi olla tyhjä.')
      return
    }

    setSaving(true)

    try {
      const response = await axios.post('/api/groups', {
        name: cleanName,
        visibility: visibility
      })

      const group = response.data.group

      setSuccess(`Ryhmä "${group.name}" luotiin.`)
      setName('')
    } catch (requestError) {
      let errorMessage = 'Ryhmän luonti epäonnistui.'

      if (requestError.response && requestError.response.data) {
        const serverError = requestError.response.data.error

        if (typeof serverError === 'string') {
          errorMessage = serverError
        } else if (serverError && serverError.message) {
          errorMessage = serverError.message
        }
      }

      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  let buttonText = 'Luo ryhmä'

  if (saving) {
    buttonText = 'Tallennetaan...'
  }

  return (
    <Container className="login-page" maxWidth="sm" sx={{ py: 6 }}>
      <Paper elevation={3} sx={{ p: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Luo uusi ryhmä
        </Typography>

        <Stack component="form" onSubmit={submit} spacing={2}>
          <TextField
            label="Ryhmän nimi"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel id="group-visibility-label">Näkyvyys</InputLabel>
            <Select
              labelId="group-visibility-label"
              label="Näkyvyys"
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
            >
              <MenuItem value="private">Yksityinen</MenuItem>
              <MenuItem value="public">Julkinen</MenuItem>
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
              Takaisin etusivulle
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