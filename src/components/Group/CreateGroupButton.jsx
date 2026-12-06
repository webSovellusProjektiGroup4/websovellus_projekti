import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../providers/AuthProvider.jsx'
import { Button } from '@mui/material'

function CreateGroupButton() {
  // Kirjautumistieto tarvitaan, jotta luontipainike voidaan piilottaa kirjautumattomalta.
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  function openCreateGroupPage() {
    navigate('/groups/new')
  }

  return (
    <Button type="button" variant="contained" onClick={openCreateGroupPage}>
      Luo uusi ryhmä
    </Button>
  )
}

export default CreateGroupButton