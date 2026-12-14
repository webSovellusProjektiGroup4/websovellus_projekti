
import { Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslation } from 'react-i18next'

function EditMovieListForm({
  name,
  visibility,
  onNameChange,
  onVisibilityChange,
  onSave,
  onCancel,
  loading
}) {
  const { t } = useTranslation()

  return (
    <Stack spacing={2}>
      <TextField
        label={t('lists.name')}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        inputProps={{ maxLength: 100 }}
        fullWidth
      />

      <TextField
        select
        label={t('visibility.label')}
        value={visibility}
        onChange={(event) => onVisibilityChange(event.target.value)}
        fullWidth
      >
        <MenuItem value="private">{t('visibility.private')}</MenuItem>
        <MenuItem value="public">{t('visibility.public')}</MenuItem>
        <MenuItem value="unlisted">{t('visibility.unlisted')}</MenuItem>
      </TextField>

      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          onClick={onSave}
          disabled={loading || !name.trim()}
        >
          {t('lists.saveChanges')}
        </Button>

        <Button
          variant="outlined"
          onClick={onCancel}
          disabled={loading}
        >
          {t('common.cancel')}
        </Button>
      </Stack>
    </Stack>
  )
}

export default EditMovieListForm
