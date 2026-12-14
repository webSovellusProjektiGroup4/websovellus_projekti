
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack
} from '@mui/material'

import GroupJoinRequests from './GroupJoinRequests.jsx'
import GroupInvitation from './GroupInvitation.jsx'
import { useTranslation } from 'react-i18next'

function GroupManagement({ group, open, onClose, onMemberAdded }) {
  const { t } = useTranslation()
  return (
    <Dialog
      className="group-management-dialog"
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>{t('groupDetail.manageTitle')}</DialogTitle>

      <DialogContent dividers>
        <Stack className="group-management-content">
          <GroupJoinRequests
            groupId={group.id}
            onMemberAdded={onMemberAdded}
          />

          {group.role === 'admin' && (
            <GroupInvitation
              groupId={group.id}
              visibility={group.visibility}
            />
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          {t('common.close')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default GroupManagement
