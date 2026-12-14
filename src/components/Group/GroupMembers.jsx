import { useState } from 'react'
import {
  Button,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import ConfirmDialog from '../Reusables/ConfirmDialog.jsx'

// canRemove: näytetäänkö "Poista"-napit (ryhmän hallinnassa adminille)
function GroupMembers({ members, currentUserId, canRemove = false, onRemove }) {
  const { t, i18n } = useTranslation()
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
        {t('members.title', { count: members.length })}
      </Typography>

      <List disablePadding>
        {members.map((member) => {
          const isCurrentUser = member.id === currentUserId

          return (
            <ListItem key={member.id ?? member.username} divider className="management-list-item">
              <ListItemText
                primary={isCurrentUser ? t('members.you', { name: member.username }) : member.username}
                secondary={t('members.joined', {
                  role: member.role,
                  date: new Date(member.joined_at).toLocaleString(i18n.resolvedLanguage, {
                    dateStyle: 'short',
                    timeStyle: 'short'
                  })
                })}
              />

              {canRemove && !isCurrentUser && (
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={() => setSelectedMemberId(member.id)}
                >
                  {t('members.removeShort')}
                </Button>
              )}
            </ListItem>
          )
        })}
      </List>

      <ConfirmDialog
        open={selectedMemberId !== null}
        title={t('members.remove')}
        message={t('members.confirmRemove')}
        onClose={() => setSelectedMemberId(null)}
        onConfirm={handleConfirm}
      />
    </Stack>
  )
}

export default GroupMembers
