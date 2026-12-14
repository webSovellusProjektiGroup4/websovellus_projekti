import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Divider
} from '@mui/material'
import { useTranslation } from 'react-i18next'

import GroupJoinRequests from './GroupJoinRequests.jsx'
import GroupInvitation from './GroupInvitation.jsx'
import GroupMembers from '../../components/Group/GroupMembers.jsx'

function GroupManagement({ group, open, onClose, onMemberAdded, currentUserId, onRemove }) {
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
          <GroupJoinRequests groupId={group.id} onMemberAdded={onMemberAdded} />
          <Divider />
          <GroupMembers
            members={group.members}
            currentUserId={currentUserId}
            canRemove
            onRemove={onRemove}
          />
          <Divider />
          <GroupInvitation groupId={group.id} visibility={group.visibility} />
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
