import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Alert, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../../utils/apiErrorMessage.js'

const PAGE_SIZE = 4

// Omistaa hakusanansa ja näkyvien hakutulosten määrän; ei tunne listan ID:tä.
function GroupMovieSearch({ onAddMovie }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [searching, setSearching] = useState(false)
  const [addingId, setAddingId] = useState(null)
  const [error, setError] = useState('')
  const searchVersion = useRef(0)

  // Vanhojen hakuvastausten käsittely estetään komponentin poistuessa.
  useEffect(() => () => { searchVersion.current += 1 }, [])

  function resetSearch() {
    searchVersion.current += 1
    setQuery('')
    setResults([])
    setSearched(false)
    setVisibleCount(PAGE_SIZE)
    setSearching(false)
    setError('')
  }

  function toggleSearch() {
    if (addingId !== null) return
    resetSearch()
    setOpen((previous) => !previous)
  }

  async function searchMovies(event) {
    event.preventDefault()
    if (!query.trim() || searching) return

    const version = ++searchVersion.current
    setSearching(true)
    setError('')
    setResults([])
    setSearched(false)
    setVisibleCount(PAGE_SIZE)
    try {
      const response = await axios.get('/api/movies/search', {
        params: { query: query.trim() }
      })
      if (version === searchVersion.current) {
        setResults(response.data.results ?? [])
        setSearched(true)
      }
    } catch {
      if (version === searchVersion.current) setError(t('groupSearch.fetchFailed'))
    } finally {
      if (version === searchVersion.current) setSearching(false)
    }
  }

  async function addMovie(movie) {
    if (addingId !== null) return
    setAddingId(movie.id)
    setError('')
    try {
      await onAddMovie(movie)
      resetSearch()
    } catch (requestError) {
      setError(apiErrorMessage(requestError, t('groupSearch.addFailed')))
    } finally {
      setAddingId(null)
    }
  }

  return (
    <Stack spacing={2}>
      <Button variant="outlined" onClick={toggleSearch}>
        {open ? t('groupSearch.close') : t('groupSearch.open')}
      </Button>
      {open && (
        <Stack spacing={2}>
          <Stack component="form" onSubmit={searchMovies} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField
              label={t('groupSearch.label')}
              placeholder={t('groupSearch.placeholder')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              size="small"
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={!query.trim() || searching} sx={{ flexShrink: 0 }}>
              {searching ? t('common.searching') : t('groupSearch.search')}
            </Button>
          </Stack>
          {error && <Alert severity="error">{error}</Alert>}
          {searched && results.length === 0 && <Typography>{t('groupSearch.noMovies')}</Typography>}

          {results.slice(0, visibleCount).map((movie) => (
            <Paper key={movie.id} variant="outlined" sx={{ p: 2 }}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                {movie.poster_path && (
                  <img
                    src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                    alt={movie.title}
                    style={{ width: 65, borderRadius: 5 }}
                  />
                )}
                <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontWeight="bold">{movie.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {movie.release_date?.slice(0, 4)}
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={addingId !== null}
                    onClick={() => addMovie(movie)}
                  >
                    {addingId === movie.id ? t('groupSearch.adding') : t('groupSearch.add')}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          ))}

          {results.length > visibleCount && (
            <Button variant="outlined" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
              {t('groupSearch.more')}
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  )
}

export default GroupMovieSearch
