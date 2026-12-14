import { useState } from 'react'
import axios from 'axios'
import { Alert, Button, Stack, TextField, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'

// Ryhmän adminille: luo kutsulinkin ja näyttää sen kopioitavaksi
function GroupInvitation({ groupId }) {
  const { t } = useTranslation()
  const [inviteLink, setInviteLink] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const createInvitation = async () => {
    try {
      const response = await axios.post('/api/groups/createGroupInvitation', { groupId })
      setInviteLink(`${window.location.origin}/join/${response.data.token}`)
      setError('')
      setCopied(false)
    } catch {
      setError(t('invite.failed'))
    }
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(inviteLink)
    setCopied(true)
  }

  return (
    <Stack component="section" className="management-section">
      <Typography variant="subtitle1" component="h3" className="management-section-title">
        {t('invite.title')}
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {inviteLink ? (
        <>
          <Stack direction="row" spacing={1}>
            <TextField
              value={inviteLink}
              size="small"
              fullWidth
              slotProps={{ htmlInput: { readOnly: true } }}
              onFocus={(event) => event.target.select()}
            />
            <Button size="small" variant="contained" onClick={copyLink}>
              {copied ? t('invite.copied') : t('invite.copy')}
            </Button>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {t('invite.valid')}
          </Typography>
        </>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t('invite.hint')}
        </Typography>
      )}

      <div>
        <Button size="small" variant="outlined" onClick={createInvitation}>
          {inviteLink ? t('invite.createNew') : t('invite.create')}
        </Button>
      </div>
    </Stack>
  )
}

export default GroupInvitation
