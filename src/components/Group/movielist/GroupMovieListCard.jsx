import { useMemo, useState } from 'react'
import { Alert, Box, Button, IconButton, MenuItem, Paper, Stack, TextField, Tooltip, Typography } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import DeleteIcon from '@mui/icons-material/DeleteOutlineOutlined'
import GroupMovieSearch from './GroupMovieSearch.jsx'
import GroupMovieItem from './GroupMovieItem.jsx'
import { useTranslation } from 'react-i18next'

// Yksi avattava lista. Järjestämisasetus kuuluu luontevasti tälle listalle.
function GroupMovieListCard({
  list, role, open, onToggle, onDelete,
  items, loading, error, actionLoading, onAddMovie, onRateMovie, onRemoveMovie, onSaveComment
}) {
  const { t, i18n } = useTranslation()
  const [sortBy, setSortBy] = useState('rating')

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
        return copy.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? '', i18n.resolvedLanguage))
      case 'year':
        return copy.sort((a, b) => (b.release_date ?? '').localeCompare(a.release_date ?? ''))
      default:
        return copy
    }
  }, [items, sortBy, i18n.resolvedLanguage])

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Button
          onClick={onToggle}
          aria-expanded={open}
          endIcon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          sx={{
            justifyContent: 'space-between',
            flex: 1,
            minWidth: 0,
            textAlign: 'left',
            overflowWrap: 'anywhere'
          }}
        >
          {list.name}
        </Button>

        {role === 'admin' && (
          <Tooltip title={t('lists.delete')}>
            <span>
              <IconButton
                color="error"
                size="small"
                aria-label={t('lists.delete')}
                disabled={actionLoading}
                onClick={onDelete}
              >
                <DeleteIcon />
              </IconButton>
            </span>
          </Tooltip>
        )}
      </Stack>

      {open && (
        <Stack spacing={2} sx={{ mt: 2 }}>
          {/* Haku irrotetaan valitun listan mukana: sen tila nollautuu suljettaessa. */}
          <GroupMovieSearch onAddMovie={onAddMovie} />

          <TextField
            select
            size="small"
            label={t('groupLists.sort')}
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            sx={{ maxWidth: { sm: 260 } }}
          >
            <MenuItem value="rating">{t('groupLists.sortRating')}</MenuItem>
            <MenuItem value="count">{t('groupLists.sortCount')}</MenuItem>
            <MenuItem value="mine">{t('groupLists.sortMine')}</MenuItem>
            <MenuItem value="newest">{t('groupLists.sortNewest')}</MenuItem>
            <MenuItem value="title">{t('groupLists.sortTitle')}</MenuItem>
            <MenuItem value="year">{t('groupLists.sortYear')}</MenuItem>
          </TextField>

          {loading && <Typography>{t('groupLists.loadingMovies')}</Typography>}
          {error && <Alert severity="error">{error}</Alert>}
          {!loading && !error && items.length === 0 && (
            <Typography>{t('groupLists.noMovies')}</Typography>
          )}
          {!loading && !error && sortedItems.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
                alignItems: 'start'
              }}
            >
              {sortedItems.map((item) => (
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
            </Box>
          )}
        </Stack>
      )}
    </Paper>
  )
}

export default GroupMovieListCard
