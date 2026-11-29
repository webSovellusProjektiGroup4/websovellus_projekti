import { useEffect, useState } from 'react'
import axios from 'axios'
import { Button } from '@mui/material'

// Ryhmän adminille: luo kutsulinkin ja näyttää sen kopioitavaksi
const GroupInvitation =  ({ groupId, visibility }) => {
  const [inviteLink, setInviteLink] = useState('')
  const [error, setError] = useState('')

  const createInvitation = async() => {

    try {
      const response = await axios.post('/api/groups/createGroupInvitation', {
        groupId: groupId
      })

      setInviteLink(`${window.location.origin}/join/${response.data.token}`)
      //Jos epäonnistuu
    } catch (requestError) {
      setError('Linkin luonti epäonnistui.')
    }

  }

  return (

    <section>
      <Button type="button" onClick={createInvitation}>Luo kutsulinkki</Button>

      {inviteLink && (
        <div>
          <input value={inviteLink} readOnly />
          <Button type="button" onClick={() => navigator.clipboard.writeText(inviteLink)}>Kopioi linkki</Button>
          <p>Linkki on voimassa 7 päivää.</p>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
    </section>

  )
}

export default GroupInvitation
