import { useMemo, useState } from 'react'
import { Alert, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import GroupMovieSearch from './GroupMovieSearch.jsx'
import GroupMovieItem from './GroupMovieItem.jsx'

// Yksi avattava lista. Järjestämisasetus kuuluu luontevasti tälle listalle.
function GroupMovieListCard({
  list, role, open, onToggle, onDelete,
  items, loading, error, actionLoading, onAddMovie, onRateMovie, onRemoveMovie, onSaveComment
}) {
  const [sortBy, setSortBy] = useState('rating')

  // Säilytetään tiimikaverin kuusi eri järjestämistapaa.
  const sortedItems = useMemo(() => {
    const copy = [...items]
    switch (sortBy) {
      case 'rating':
        return copy.sort((a, b) =>
          Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0) ||
          Number(b.rating_count ?? 0) - Number(a.rating_count ?? 0))
      case 'count':
        return copy.sort((a, b) => Number(b.rating_count ?? 0) - Number(a.rating_count ?? 0))
      case 'mine':
        return copy.sort((a, b) => Number(b.my_rating ?? 0) - Number(a.my_rating ?? 0))
      case 'newest':
        return copy.sort((a, b) => new Date(b.added_at) - new Date(a.added_at))
      case 'title':
        return copy.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? '', 'fi'))
      case 'year':
        return copy.sort((a, b) => (b.release_date ?? '').localeCompare(a.release_date ?? ''))
      default:
        return copy
    }
  }, [items, sortBy])

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Button
          onClick={onToggle}
          aria-expanded={open}
          sx={{ 
            justifyContent: 'space-between', 
            flex: 1, 
            textAlign: 'left' }}
        >
          {list.name} {open ? '▲' : '▼'}
        </Button>

        {role === 'admin' && (
          <Button 
          color="error" 
          variant="outlined" 
          size="small" 
          disabled={actionLoading} 
          onClick={onDelete}
          >
            Poista lista
          </Button>
        )}
      </Stack>

      {open && (
        <Stack spacing={2} sx={{ mt: 2 }}>
          {/* Haku irrotetaan valitun listan mukana: sen tila nollautuu suljettaessa. */}
          <GroupMovieSearch onAddMovie={onAddMovie} />

          <TextField
            select
            size="small"
            label="Järjestä"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <MenuItem value="rating">Paras arvio</MenuItem>
            <MenuItem value="count">Eniten arvioita</MenuItem>
            <MenuItem value="mine">Omat arviot</MenuItem>
            <MenuItem value="newest">Viimeksi lisätty</MenuItem>
            <MenuItem value="title">Otsikko</MenuItem>
            <MenuItem value="year">Uusin elokuva</MenuItem>
          </TextField>

          {loading && <Typography>Haetaan listan elokuvia...</Typography>}
          {error && <Alert severity="error">{error}</Alert>}
          {!loading && !error && items.length === 0 && (
            <Typography>Listalla ei ole elokuvia.</Typography>
          )}
          {!loading && !error && sortedItems.map((item) => (
            <GroupMovieItem
              key={item.id}
              item={item}
              role={role}
              actionLoading={actionLoading}
              onRate={onRateMovie}
              onRemove={onRemoveMovie}
              onComment={onSaveComment}
            />
          ))}
        </Stack>
      )}
    </Paper>
  )
}

export default GroupMovieListCard
