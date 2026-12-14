import { useState } from 'react'
import { Button, Stack, TextField } from '@mui/material'
import { useTranslation } from 'react-i18next'

// direction: kenttä ja nappi allekkain (column) vai vierekkäin (row).
// Oletuksena allekkain puhelimessa ja vierekkäin leveämmällä näytöllä.
// label ja placeholder: hakukentän tekstit (oletuksena elokuvahaun käännetyt tekstit).
function MovieSearch({
  onSearch,
  direction = { xs: 'column', sm: 'row' },
  label,
  placeholder
}) {
  const { t } = useTranslation()
  const [searchText, setSearchText] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    const query = searchText.trim()

    if (query) {
      onSearch(query)
    }
  }

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      direction={direction}
      spacing={2}
      sx={{
        width: '100%',
        maxWidth: 550,
        mx: 'auto',

      }}
    >
      <TextField
        label={label ?? t('search.label')}
        placeholder={placeholder ?? t('search.placeholder')}
        variant="outlined"
        size="small"
        fullWidth
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />

      <Button
        type="submit"
        variant="contained"

      >
        {t('search.button')}
      </Button>
    </Stack>
  )
}

export default MovieSearch
