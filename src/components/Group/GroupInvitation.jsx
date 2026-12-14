import { useEffect, useState } from 'react'
import axios from 'axios'
import { Button } from '@mui/material'
import { useTranslation } from 'react-i18next'

// Ryhmän adminille: luo kutsulinkin ja näyttää sen kopioitavaksi
const GroupInvitation =  ({ groupId, visibility }) => {
  const { t } = useTranslation()
  const [inviteLink, setInviteLink] = useState('')
  const [error, setError] = useState('')

  const createInvitation = async() => {

    try {
      const response = await axios.post('/api/groups/createGroupInvitation', {
        groupId: groupId
      })

      setInviteLink(`${window.location.origin}/join/${response.data.token}`)
    } catch (requestError) {
      setError(t('invite.failed'))
    }

  }

  return (

    <section>
      <Button type="button" onClick={createInvitation}>{t('invite.create')}</Button>

      {inviteLink && (
        <div>
          <input value={inviteLink} readOnly />
          <Button type="button" onClick={() => navigator.clipboard.writeText(inviteLink)}>{t('invite.copy')}</Button>
          <p>{t('invite.valid')}</p>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
    </section>

  )
}

export default GroupInvitation
