import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Alert, Button, Paper, Stack, TextField, Typography } from '@mui/material'

const PAGE_SIZE = 4

// Omistaa hakusanansa ja näkyvien hakutulosten määrän; ei tunne listan ID:tä.
function GroupMovieSearch({ onAddMovie }) {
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
      if (version === searchVersion.current) setError('Elokuvien hakeminen epäonnistui.')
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
      const serverError = requestError.response?.data?.error
      setError(typeof serverError === 'string' ? serverError : 'Elokuvan lisääminen epäonnistui.')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <Stack spacing={2}>
      <Button variant="outlined" onClick={toggleSearch}>
        {open ? 'Sulje elokuvahaku' : 'Hae ja lisää elokuvia'}
      </Button>
      {open && (
        <Stack spacing={2}>
          <Stack component="form" onSubmit={searchMovies} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField
              label="Hae elokuvaa nimellä"
              placeholder="Esim. Batman"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              size="small"
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={!query.trim() || searching} sx={{ flexShrink: 0 }}>
              {searching ? 'Haetaan...' : 'Hae elokuvia'}
            </Button>
          </Stack>
          {error && <Alert severity="error">{error}</Alert>}
          {searched && results.length === 0 && <Typography>Elokuvia ei löytynyt.</Typography>}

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
                    {addingId === movie.id ? 'Lisätään...' : 'Lisää listalle'}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          ))}

          {results.length > visibleCount && (
            <Button variant="outlined" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
              Katsele lisää elokuvia
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  )
}

export default GroupMovieSearch
