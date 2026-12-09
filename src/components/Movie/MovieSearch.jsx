import { useState } from 'react'
import { Button, Stack, TextField } from '@mui/material'

// direction: kenttä ja nappi allekkain (column) vai vierekkäin (row).
// Oletuksena allekkain puhelimessa ja vierekkäin leveämmällä näytöllä.
// label ja placeholder: hakukentän tekstit (oletuksena elokuvahaku).
function MovieSearch({
  onSearch,
  direction = { xs: 'column', sm: 'row' },
  label = 'Hae elokuvaa',
  placeholder = 'Kirjoita elokuvan nimi...'
}) {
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
        label={label}
        placeholder={placeholder}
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
        Hae
      </Button>
    </Stack>
  )
}

export default MovieSearch
