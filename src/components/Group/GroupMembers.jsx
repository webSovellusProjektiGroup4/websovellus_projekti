
import { Button, List, ListItem, Paper, Typography } from '@mui/material'
import ConfirmDialog from '../Reusables/ConfirmDialog.jsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

function GroupMembers({ members, currentUserId, isAdmin, onRemove, onLeave }) {
    const { t, i18n } = useTranslation()
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [selectedMemberId, setSelectedMemberId] = useState(null)
    const [selectedAction, setSelectedAction] = useState(null) 

  const handleRemoveClick = (memberId) => {
    setSelectedMemberId(memberId)
    setSelectedAction('remove')
    setConfirmOpen(true)
  }

  const handleConfirmClose = () => {
    setConfirmOpen(false)
  }

const handleConfirm = () => {
  if (selectedAction === 'remove' && selectedMemberId !== null) {
    onRemove(selectedMemberId)
  }

  if (selectedAction === 'leave') {
    onLeave()
  }

  handleConfirmClose()
  setSelectedMemberId(null)
  setSelectedAction(null)
}

  const handleLeaveClick = () => {
    setSelectedAction('leave')
    setConfirmOpen(true)
  }

  return (
    <Paper className="members-list">
      <Typography variant="h6" component="h2">
        {t('members.title')}
      </Typography>

      <List>
        {members.map((member) => (
          <ListItem key={member.id ?? member.username}>

            <Typography>
              {member.username} ({member.role},{' '}
              {new Date(member.joined_at).toLocaleString(i18n.resolvedLanguage, {

                dateStyle: 'short',
                timeStyle: 'short'

              })}
              )
            </Typography>

            {isAdmin && member.id !== currentUserId && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => handleRemoveClick(member.id)}
              >
                {t('members.remove')}
              </Button>
            )}

            {member.id === currentUserId && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => handleLeaveClick()}
              >
                {t('members.leave')}
              </Button>
            )}
          </ListItem>
        ))}
      </List>
      <ConfirmDialog
        open={confirmOpen}
        title={
          selectedAction === 'leave'
            ? t('members.leave')
            : t('members.remove')
        }
        message={
          selectedAction === 'leave'
            ? t('members.confirmLeave')
            : t('members.confirmRemove')
        }
        onClose={handleConfirmClose}
        onConfirm={handleConfirm}
      />
    </Paper>
  )
}

export default GroupMembers
