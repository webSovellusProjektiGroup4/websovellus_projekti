
import { Button, List, ListItem, Paper, Typography } from '@mui/material'
import ConfirmDialog from '../Reusables/ConfirmDialog.jsx'
import { useState } from 'react'

function GroupMembers({ members, currentUserId, isAdmin, onRemove, onLeave }) {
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
        Jäsenet
      </Typography>

      <List>
        {/* Jokaisesta jäsenestä muodostetaan yksi listan rivi. */}
        {members.map((member) => (
          <ListItem key={member.id ?? member.username}>

            <Typography>
              {member.username} ({member.role},{' '}
              {new Date(member.joined_at).toLocaleString('fi-FI', { //suomen kielellä suomen alueella.

                dateStyle: 'short',
                timeStyle: 'short'

              })}
              )
            </Typography>

            {/* Ylläpitäjä voi poistaa muita jäseniä. */}
            {isAdmin && member.id !== currentUserId && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => handleRemoveClick(member.id)}
              >
                Poista jäsen
              </Button>
            )}

            {/* Jokainen jäsen voi poistua ryhmästä omalta riviltään. */}
            {member.id === currentUserId && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => handleLeaveClick()}
              >
                Poistu ryhmästä
              </Button>
            )}
          </ListItem>
        ))}
      </List>
      <ConfirmDialog
        open={confirmOpen}
        title={
          selectedAction === 'leave'
            ? 'Poistu ryhmästä'
            : 'Poista jäsen'
        }
        message={
          selectedAction === 'leave'
            ? 'Haluatko varmasti poistua ryhmästä?'
            : 'Haluatko varmasti poistaa tämän jäsenen ryhmästä?'
        }
        onClose={handleConfirmClose}
        onConfirm={handleConfirm}
      />
    </Paper>
  )
}

export default GroupMembers
