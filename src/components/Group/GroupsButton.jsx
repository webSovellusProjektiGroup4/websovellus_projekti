import { useNavigate } from 'react-router-dom'
import { Button } from '@mui/material'

function GroupsButton() {
  const navigate = useNavigate()

  function openGroupsPage() {
    navigate('/groups')
  }

  return (
    <Button type="button" variant="contained" onClick={openGroupsPage}>
      Ryhmät
    </Button>
  )
}

export default GroupsButton