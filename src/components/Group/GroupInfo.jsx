
import { Button, Paper, Stack, Typography } from '@mui/material'
import groupVisibilityText from '../../utils/groupVisibilityText.js'
import { useTranslation } from 'react-i18next'

function GroupInfo({ group, onManage }) {
  const { t } = useTranslation()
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

        {group.role === 'admin' && (
          <Button
            className="group-manage-button"
            variant="contained"
            onClick={onManage}
          >
            {t('groupDetail.manage')}
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

export default GroupInfo
