import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../providers/AuthProvider.jsx'
import { Button } from '@mui/material'
import { useTranslation } from 'react-i18next'

function CreateGroupButton() {
  // Kirjautumistieto tarvitaan, jotta luontipainike voidaan piilottaa kirjautumattomalta.
  const { user } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  if (!user) {
    return null
  }

  function openCreateGroupPage() {
    navigate('/groups/new')
  }

  return (
    <Button type="button" variant="contained" onClick={openCreateGroupPage}>
      {t('groups.createNew')}
    </Button>
  )
}

export default CreateGroupButton