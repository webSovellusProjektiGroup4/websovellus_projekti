import { useState } from 'react'
import { Button, Paper, Stack, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import groupVisibilityText from '../../utils/groupVisibilityText.js'
import ConfirmDialog from '../Reusables/ConfirmDialog.jsx'

function GroupInfo({ group, onManage, onLeave }) {
  const { t } = useTranslation()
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
          {t('groupDetail.visibility', { value: groupVisibilityText(group.visibility) })}
        </Typography>

        <Typography>
          {t('groupDetail.role', { role: group.role })}
        </Typography>

        <Stack direction="row" className="group-detail-actions">
          {group.role === 'admin' && (
            <Button
              variant="contained"
              onClick={onManage}
            >
              {t('groupDetail.manage')}
            </Button>
          )}

          <Button
            variant="outlined"
            color="error"
            onClick={() => setLeaveConfirmOpen(true)}
          >
            {t('members.leave')}
          </Button>
        </Stack>
      </Stack>

      <ConfirmDialog
        open={leaveConfirmOpen}
        title={t('members.leave')}
        message={t('members.confirmLeave')}
        onClose={() => setLeaveConfirmOpen(false)}
        onConfirm={handleLeaveConfirm}
      />
    </Paper>
  )
}

export default GroupInfo
