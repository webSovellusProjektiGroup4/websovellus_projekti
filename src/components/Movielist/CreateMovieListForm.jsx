
import { Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslation } from 'react-i18next'

function CreateMovieListForm({
  name,
  visibility,
  saving,
  onNameChange,
  onVisibilityChange,
  onSubmit
}) {
  const { t } = useTranslation()

  return (
    <Stack component="form" onSubmit={onSubmit} spacing={2}>
      <TextField
        label={t('lists.name')}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        inputProps={{ maxLength: 100 }}
        placeholder={t('lists.namePlaceholder')}
        required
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

      <Button type="submit" variant="contained" disabled={saving}>
        {saving ? t('common.saving') : t('lists.create')}
      </Button>
    </Stack>
  )
}

export default CreateMovieListForm
