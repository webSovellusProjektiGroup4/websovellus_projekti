import { useState } from 'react'
import axios from 'axios'
import {
  Alert, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Stack, TextField
} from '@mui/material'

// Listan nimen kysyminen ja tallentaminen tapahtuvat omassa dialogissa.
function CreateMovieListDialog({ groupId, open, onClose, onCreated }) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleClose() {
    if (saving) return
    setName('')
    setError('')
    onClose()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Anna listalle nimi.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const response = await axios.post(`/api/groups/${groupId}/lists`, {
        name: cleanName
      })
      onCreated(response.data.list)
      setName('')
      setError('')
      onClose()
    } catch (requestError) {
      const serverError = requestError.response?.data?.error
      setError(typeof serverError === 'string' ? serverError : 'Listan luominen epäonnistui.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <Stack component="form" onSubmit={handleSubmit}>
        <DialogTitle>Luo uusi elokuvalista</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Listan nimi"
              placeholder="Esim. Parhaat kauhuelokuvat"
              value={name}
              onChange={(event) => setName(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 100 } }}
              required
              autoFocus
              fullWidth
            />
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={saving}>Peruuta</Button>
          <Button type="submit" variant="contained" disabled={saving || !name.trim()}>
            {saving ? 'Tallennetaan...' : 'Luo lista'}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  )
}

export default CreateMovieListDialog
