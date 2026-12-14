import { useNavigate } from 'react-router-dom'
import { Button } from '@mui/material'
import { useTranslation } from 'react-i18next'

function GroupsButton() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  function openGroupsPage() {
    navigate('/groups')
  }

  return (
    <Button type="button" variant="contained" onClick={openGroupsPage}>
      {t('nav.groups')}
    </Button>
  )
}

export default GroupsButton