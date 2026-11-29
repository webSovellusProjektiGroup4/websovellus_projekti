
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

function GroupManagement({ group, open, onClose, onMemberAdded }) {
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
          {/* Liittymispyyntöjen hallinta */}
          <GroupJoinRequests
            groupId={group.id}
            onMemberAdded={onMemberAdded}
          />

          {/* Kutsut näytetään vain ylläpitäjälle. */}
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
          Sulje
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default GroupManagement
