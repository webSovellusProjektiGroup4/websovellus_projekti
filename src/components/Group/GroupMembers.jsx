import { useState } from 'react'
import {
  Button,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography
} from '@mui/material'
import ConfirmDialog from '../Reusables/ConfirmDialog.jsx'

// canRemove: näytetäänkö "Poista"-napit (ryhmän hallinnassa adminille)
function GroupMembers({ members, currentUserId, canRemove = false, onRemove }) {
  const [selectedMemberId, setSelectedMemberId] = useState(null)

  const handleConfirm = () => {
    if (selectedMemberId !== null) {
      onRemove(selectedMemberId)
    }
    setSelectedMemberId(null)
  }

  return (
    <Stack component="section" className="management-section">
      <Typography variant="subtitle1" component="h3" className="management-section-title">
        Jäsenet ({members.length})
      </Typography>

      <List disablePadding>
        {members.map((member) => {
          const isCurrentUser = member.id === currentUserId

          return (
            <ListItem key={member.id ?? member.username} divider className="management-list-item">
              <ListItemText
                primary={isCurrentUser ? `${member.username} (sinä)` : member.username}
                secondary={`${member.role} · liittyi ${new Date(member.joined_at).toLocaleString('fi-FI', {
                  dateStyle: 'short',
                  timeStyle: 'short'
                })}`}
              />

              {canRemove && !isCurrentUser && (
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={() => setSelectedMemberId(member.id)}
                >
                  Poista
                </Button>
              )}
            </ListItem>
          )
        })}
      </List>

      <ConfirmDialog
        open={selectedMemberId !== null}
        title="Poista jäsen"
        message="Haluatko varmasti poistaa tämän jäsenen ryhmästä?"
        onClose={() => setSelectedMemberId(null)}
        onConfirm={handleConfirm}
      />
    </Stack>
  )
}

export default GroupMembers
