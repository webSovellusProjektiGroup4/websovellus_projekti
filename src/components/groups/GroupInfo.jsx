
import { Button, Paper, Stack, Typography } from '@mui/material'
import groupVisibilityText from '../../utils/groupVisibilityText.js'

function GroupInfo({ group, onManage }) {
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

        {/* Hallintapainike näkyy vain ylläpitäjälle. */}
        {group.role === 'admin' && (
          <Button
            className="group-manage-button"
            variant="contained"
            onClick={onManage}
          >
            Hallinnoi ryhmää
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

export default GroupInfo
