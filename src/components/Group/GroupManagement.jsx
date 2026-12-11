import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Divider
} from '@mui/material'

import GroupJoinRequests from './GroupJoinRequests.jsx'
import GroupInvitation from './GroupInvitation.jsx'
import GroupMembers from '../../components/Group/GroupMembers.jsx'

function GroupManagement({ group, open, onClose, onMemberAdded, currentUserId, onRemove }) {

  return (
    <Dialog
      className="group-management-dialog"
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>Ryhmän hallinta</DialogTitle>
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
          Sulje
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default GroupManagement
