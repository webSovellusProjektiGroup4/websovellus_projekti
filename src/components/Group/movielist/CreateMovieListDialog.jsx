import { useState } from 'react'
import axios from 'axios'
import {
  Alert, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Stack, TextField
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../../utils/apiErrorMessage.js'

function CreateMovieListDialog({ groupId, open, onClose, onCreated }) {
  const { t } = useTranslation()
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
      setError(t('lists.nameRequired'))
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
      setError(apiErrorMessage(requestError, t('lists.createFailed')))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <Stack component="form" onSubmit={handleSubmit}>
        <DialogTitle>{t('groupLists.dialogTitle')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label={t('lists.name')}
              placeholder={t('groupLists.namePlaceholder')}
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
          <Button onClick={handleClose} disabled={saving}>{t('common.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={saving || !name.trim()}>
            {saving ? t('common.saving') : t('lists.create')}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  )
}

export default CreateMovieListDialog
