import { useState } from 'react'
import { Button, Paper, Stack, Typography } from '@mui/material'
import groupVisibilityText from '../../utils/groupVisibilityText.js'
import ConfirmDialog from '../Reusables/ConfirmDialog.jsx'

function GroupInfo({ group, onManage, onLeave }) {
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false)

  const handleLeaveConfirm = () => {
    setLeaveConfirmOpen(false)
    onLeave()
  }

  return (
    <Paper className="group-detail">
      <Stack className="group-detail-content">
        <Typography variant="h4" component="h1">
          {group.name}
        </Typography>

        <Typography>
          Näkyvyys: {groupVisibilityText(group.visibility)}
        </Typography>

        <Typography>
          Roolisi ryhmässä: {group.role}
        </Typography>

        <Stack direction="row" className="group-detail-actions">
          {group.role === 'admin' && (
            <Button
              variant="contained"
              onClick={onManage}
            >
              Hallinnoi ryhmää
            </Button>
          )}

          <Button
            variant="outlined"
            color="error"
            onClick={() => setLeaveConfirmOpen(true)}
          >
            Poistu ryhmästä
          </Button>
        </Stack>
      </Stack>

      <ConfirmDialog
        open={leaveConfirmOpen}
        title="Poistu ryhmästä"
        message="Haluatko varmasti poistua ryhmästä?"
        onClose={() => setLeaveConfirmOpen(false)}
        onConfirm={handleLeaveConfirm}
      />
    </Paper>
  )
}

export default GroupInfo
