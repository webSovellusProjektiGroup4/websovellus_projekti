import { useEffect, useState, useMemo  } from 'react'
import axios from 'axios'
import { Alert, Button, Paper, Stack, TextField, Typography, MenuItem } from '@mui/material'
import { useLocation, useNavigate } from 'react-router-dom'
import StarRating from '../Reusables/StarRating.jsx'

// Komponentti saa ryhmän tunnisteen GroupDetailPagelta
function GroupMovieLists({ groupId, role }) {

  const [selectedListId, setSelectedListId] = useState(null)
  const [listItems, setListItems] = useState([])
  const [sortBy, setSortBy] = useState('rating')

  const [movieSearch, setMovieSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [visibleMovies, setVisibleMovies] = useState(4)

  const [lists, setLists] = useState([])
  const [loadingLists, setLoadingLists] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [name, setName] = useState('')

  // Kertoo, onko listan tallentaminen parhaillaan käynnissä.
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const navigate = useNavigate()
  const location = useLocation()

  const openDetails = (tmdbId) => navigate(`/movies/${tmdbId}`, { state: { background: location } })

  const sortedItems  = useMemo(() => {
    const copy = [...listItems]
    switch (sortBy) {

      case 'rating':
        return copy.sort((a, b) => Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0) || b.rating_count - a.rating_count)
      case 'count':
        return copy.sort((a, b) => b.rating_count - a.rating_count)
      case 'mine':
        return copy.sort((a, b) => (b.my_rating ?? 0) - (a.my_rating ?? 0))
      case 'newest':
        return copy.sort((a, b) => new Date(b.added_at) - new Date(a.added_at))
      case 'title':
        return copy.sort((a, b) => a.title.localeCompare(b.title, 'fi'))
      case 'year':
        return copy.sort((a, b) => (b.release_date ?? '').localeCompare(a.release_date ?? ''))
      default:
        return copy

    }
  }, [listItems, sortBy ])

  // Hae listat ryhmästä
  useEffect(() => {

    // Estää vanhentuneen pyynnön tulosten käyttämisen.
    let cancelled = false

    async function fetchLists() {

      setLoadingLists(true)
      setLoadError('')

      try {
        const response = await axios.get(
          `/api/groups/${groupId}/lists`
        )
        if (!cancelled) {
          setLists(response.data.lists)
        }
      } catch (requestError) {
        if (!cancelled) {
          setLoadError('Ryhmän listojen hakeminen epäonnistui.')
        }
      } finally {
        if (!cancelled) {
          setLoadingLists(false)
        }
      }
    }
    fetchLists()

    // Siivotaan vanha haku, jos komponentti poistuutai ryhmän tunniste vaihtuu.
    return () => {
      cancelled = true
    }

  }, [groupId])

  // Tämä funktio suoritetaan ko käyttäjä lähettää lomakkeen
  async function createList(event) {

    // Estetään selaimen oletustoiminto joka latais sivun uudelleen.
    event.preventDefault()

    // Poistetaan ylimääräset välilyönnit.
    const cleanName = name.trim()

    // Estetään tyhjän listan nimen lähettäminen.
    if (cleanName === '') {
      setError('Anna listalle nimi.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await axios.post(
        `/api/groups/${groupId}/lists`,
        { name: cleanName }
      )
      setLists((previousLists) => [ // previousLists tarkoittaa aiemmin tallennettuja listoja.
        response.data.list,
        ...previousLists
      ])

      setSuccess(`Lista "${response.data.list.name}" luotiin!`)

      setName('') // Tyhjennetään lomake onnistuneen tallennuksen jälkeen.

    } catch (requestError) {
      const serverError = requestError.response?.data?.error // Haetaan virheilmoitus backendistä, jos sellainen on.

      setError(
        typeof serverError === 'string'
          ? serverError // Jos virheilmoitus on merkkijono, näytetään se.
          : 'Listan luominen epäonnistui.'
      )

    } finally {

      // Tallennus päättyy riippumatta siitä, onnistuiko se.
      setSaving(false)
    }
  }

  async function openList(listId) {

    // Nollataan elokuvahaku aina, kun listaa klikataan.
    setVisibleMovies(4)
    setSearchOpen(false)
    setSearchResults([])
    setMovieSearch('')

    // Jos käyttäjä klikkaa jo avattua listaa,
    // suljetaan lista.
    if (selectedListId === listId) {
      setSelectedListId(null)
      setListItems([])
      return
    }

    // Tallennetaan valitun listan tunniste.
    setSelectedListId(listId)

    // Tyhjennetään edellisen listan elokuvat.
    setListItems([])

    try {
    // Pyydetään backendiltä valitun listan elokuvat.
      const response = await axios.get(
        `/api/groups/${groupId}/lists/${listId}/items`
      )

      // Tallennetaan haetut elokuvat Reactin tilaan.
      setListItems(response.data.items)

    } catch (error) {
      console.error('Elokuvien hakeminen epäonnistui:', error)
    }
  }

  // Hakee elokuvia niiden nimellä.
  async function searchMovies() {

    // Ei haeta mitään, jos hakukenttä on tyhjä.
    if (movieSearch.trim() === '') {
      return
    }

    try {
    // Käytetään samaa API-reittiä kuin etusivulla.
      const response = await axios.get('/api/movies/search', {
        params: { query: movieSearch }
      })

      // Tallennetaan hakutulokset Reactin tilaan.
      setSearchResults(response.data.results)

    } catch (error) {
      console.error('Elokuvien hakeminen epäonnistui:', error)
      alert('Elokuvien hakeminen epäonnistui.')
    }
  }

  // Lisää käyttäjän valitseman elokuvan ryhmän listalle.
  async function addMovie(movie) {

    try {
    // Lähetetään valitun elokuvan TMDB-tunniste backendille.
      await axios.post(
        `/api/groups/${groupId}/lists/${selectedListId}/items`,
        { tmdbId: movie.id }
      )

      // Haetaan listan elokuvat uudelleen.
      const response = await axios.get(
        `/api/groups/${groupId}/lists/${selectedListId}/items`
      )

      // Päivitetään listan sisältö.
      setListItems(response.data.items)

      // Tyhjennetään hakutulokset ja hakukenttä.
      setSearchResults([])
      setMovieSearch('')

    } catch (error) {
      console.error('Elokuvan lisääminen epäonnistui:', error)

      alert(
        error.response?.data?.error ||
      'Elokuvan lisääminen epäonnistui.'
      )
    }
  }

  // Arvioi ryhmälistan elokuva.
  async function rateMovie(itemId, rating) {

    try {
    // Lähetetään rating.
      await axios.put(
        `/api/groups/${groupId}/lists/${selectedListId}/items/${itemId}/rating`,
        {  rating }
      )

      // Haetaan listan elokuvat uudelleen.
      const response = await axios.get(
        `/api/groups/${groupId}/lists/${selectedListId}/items`
      )

      // Päivitetään listan sisältö.
      setListItems(response.data.items)

    } catch (error) {
      console.error('Elokuvan arviointi epäonnistui:', error)

      alert(
        error.response?.data?.error ||
      'Elokuvan arviointi epäonnistui.'
      )
    }
  }

  // Poistaa elokuvan ryhmän elokuvalistalta.
  async function removeMovie(itemId) {

    // Varmistetaan, että käyttäjä haluaa poistaa elokuvan.
    const confirmed = window.confirm('Haluatko varmasti poistaa tämän elokuvan listalta?')

    // Jos käyttäjä valitsee Peruuta, lopetetaan.
    if (!confirmed) {
      return
    }

    try {
    // Lähetetään poistopyyntö backendille.
      await axios.delete(
        `/api/groups/${groupId}/lists/${selectedListId}/items/${itemId}`
      )

      // Poistetaan elokuva myös Reactin näkyvästä listasta.
      setListItems((previousItems) =>
        previousItems.filter((item) => item.id !== itemId)
      )

    } catch (error) {
      console.error('Elokuvan poistaminen epäonnistui:', error)

      alert(
        error.response?.data?.error ||
      'Elokuvan poistaminen epäonnistui.'
      )
    }
  }

  // Poistaa kokonaisen ryhmän elokuvalistan.
  async function deleteList(listId) {

    // Varmistetaan käyttäjältä, haluaako hän poistaa listan.
    const confirmed = window.confirm(
      'Haluatko varmasti poistaa koko elokuvalistan?'
    )

    // Jos käyttäjä peruuttaa, mitään ei tehdä.
    if (!confirmed) {
      return
    }

    try {
    // Lähetetään poistopyyntö backendille.
      await axios.delete(`/api/groups/${groupId}/lists/${listId}`)

      // Poistetaan lista Reactin näkyvästä listauksesta.
      setLists((previousLists) =>
        previousLists.filter((list) => list.id !== listId)
      )

      // Jos poistettu lista oli avoinna, suljetaan se.
      if (selectedListId === listId) {
        setSelectedListId(null)
        setListItems([])
        setSearchOpen(false)
        setSearchResults([])
        setMovieSearch('')
      }

    } catch (error) {
      console.error('Elokuvalistan poistaminen epäonnistui:', error)

      alert(
        error.response?.data?.error ||
      'Elokuvalistan poistaminen epäonnistui.'
      )
    }
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>

        <Typography variant="h5" component="h2">
          Ryhmän elokuvalistat
        </Typography>

        {/* Näytetään latausviesti, jos tietoja haetaan. */}
        {loadingLists && (
          <Typography>Haetaan elokuvalistoja...</Typography>
        )}

        {/* Näytetään virheviesti, jos hakeminen epäonnistui. */}
        {!loadingLists && loadError && (
          <Alert severity="error">{loadError}</Alert>
        )}

        {/* Näytetään ilmoitus, jos listoja ei ole. */}
        {!loadingLists && !loadError && lists.length === 0 && (
          <Typography>
            Ryhmälle ei ole vielä luotu elokuvalistoja.
          </Typography>
        )}

        {/* Näytetään elokuvalistat, jos niitä löytyy. */}
        {!loadingLists && !loadError && lists.length > 0 && (
          <Stack spacing={1}>

            {lists.map((list) => (
              <Paper
                key={list.id}
                variant="outlined"
                sx={{ p: 2 }}
              >

                {/* Listan otsikko ja ylläpitäjän poistopainike */}
                <Stack direction="row" spacing={1} alignItems="center">

                  {/* Listan avaaminen ja sulkeminen */}
                  <Button
                    onClick={() => openList(list.id)}
                    sx={{ justifyContent: 'space-between', flex: 1 }}
                  >
                    {list.name}
                    {selectedListId === list.id ? '▲' : '▼'}
                  </Button>

                  {/* Vain admin voi poistaa listan */}
                  {role === 'admin' && (
                    <Button
                      color="error"
                      variant="outlined"
                      size="small"
                      onClick={() => deleteList(list.id)}
                    >
                      Poista lista
                    </Button>
                  )}

                </Stack>

                {/* Näytetään lisäteksti vain valitulle listalle. */}
                {selectedListId === list.id && (
                  <Stack spacing={1} sx={{ mt: 2 }}>

                    {/* Painike avaa ja sulkee elokuvahaun. */}
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setSearchOpen(!searchOpen)
                        setSearchResults([])
                        setMovieSearch('')
                        setVisibleMovies(4)
                      }}
                    >

                      {searchOpen ? 'Sulje elokuvahaku' : 'Hae ja lisää elokuvia'}
                    </Button>
                    {/* Kenttä, johon käyttäjä kirjoittaa elokuvan TMDB-tunnisteen. */}
                    {searchOpen && (
                      <Stack spacing={2}>

                        <TextField
                          label="Hae elokuvaa nimellä"
                          placeholder="Esim. Batman"
                          value={movieSearch}
                          onChange={(event) => setMovieSearch(event.target.value)}
                          size="small"
                        />

                        <Button variant="contained" onClick={(event) => {
                          event.stopPropagation()
                          searchMovies()
                        }}>
                          Hae elokuvia
                        </Button>

                        {/* Näytetään haetut elokuvat kortteina. */}
                        {searchResults.slice(0, visibleMovies).map((movie) => (

                          <Paper key={movie.id}
                            variant="outlined"
                            sx={{ p: 2 }}
                          >

                            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                              {/* Elokuvan juliste */}
                              {movie.poster_path && (
                                <img
                                  src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                                  alt={movie.title}
                                  style={{
                                    width: 65,
                                    borderRadius: 5
                                  }}
                                />
                              )}

                              {/* Elokuvan nimi, vuosi ja lisäyspainike */}
                              <Stack spacing={1} sx={{ flex: 1 }}>

                                <Typography fontWeight="bold">
                                  {movie.title}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                  {movie.release_date?.slice(0, 4)}
                                </Typography>

                                <Button
                                  variant="outlined"
                                  size="small"
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    addMovie(movie)
                                  }}
                                >
                                  Lisää listalle
                                </Button>

                              </Stack>

                            </Stack>

                          </Paper>

                        ))}

                        {/* Näytetään painike vain, jos hakutuloksia on vielä piilossa. */}
                        {searchResults.length > visibleMovies && (
                          <Button
                            variant="outlined"
                            onClick={() => setVisibleMovies(visibleMovies + 4)}
                          >
                            Katsele lisää elokuvia
                          </Button>
                        )}
                      </Stack>
                    )}

                    <TextField select size="small" label="Järjestä" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <MenuItem value="rating">Paras arvio</MenuItem>
                      <MenuItem value="count">Eniten arvioita</MenuItem>
                      <MenuItem value="mine">Omat arviot</MenuItem>
                      <MenuItem value="newest">Viimeksi lisätty</MenuItem>
                      <MenuItem value="title">Otsikko</MenuItem>
                      <MenuItem value="year">Uusin elokuva</MenuItem>
                    </TextField>

                    {listItems.length === 0 && (
                      <Typography>Listalla ei ole elokuvia.</Typography>
                    )}

                    {/* Näytetään elokuvat pieninä kortteina. */}
                    {sortedItems.map((item) => (
                      <Paper key={item.id} variant="outlined"
                        sx={{ p: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }  }}
                        onClick={() => openDetails(item.tmdb_id)}
                      >
                        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>

                          {/* Elokuvan juliste */}
                          {item.poster_path && (
                            <img
                              src={`https://image.tmdb.org/t/p/w185${item.poster_path}`}
                              alt={item.title}
                              style={{
                                width: 65,
                                borderRadius: 5
                              }}
                            />
                          )}

                          {/* Elokuvan nimi ja julkaisuvuosi */}
                          <Stack spacing={0.5} sx={{ flex: 1 }}>

                            <Typography fontWeight="bold">
                              {item.title}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                              {item.release_date?.slice(0, 4)}
                            </Typography>
                            {/* Ryhmän keskiarvo */}
                            {item.rating_count > 0 ? (
                              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                <StarRating value={Number(item.average_rating)} readOnly size="small" />
                                <Typography variant="body2">({item.rating_count})</Typography>
                              </Stack>
                            ) : (
                              <Typography variant="body2">Ei arvioita</Typography>
                            )}

                            {/* Käyttäjän oma arvio */}
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                              <Typography variant="body2">Oma arvio:</Typography>
                              <StarRating value={item.my_rating} onChange={(value) => rateMovie(item.id, value)} size="small" />
                            </Stack>

                          </Stack>

                          {/* Poistopainike näkyy vain ryhmän ylläpitäjälle. */}
                          {role === 'admin' && (
                            <Button
                              color="error"
                              variant="outlined"
                              size="small"
                              onClick={(event) => {
                                event.stopPropagation()
                                removeMovie(item.id)
                              }}
                            >
                              Poista
                            </Button>
                          )}

                        </Stack>

                      </Paper>

                    ))}

                  </Stack>
                )}

              </Paper>
            ))}
          </Stack>
        )}

        {/* Lomake uuden listan luomiseen */}
        <Stack component="form" onSubmit={createList} spacing={2}>

          <TextField
            label="Uuden listan nimi"
            placeholder="Esim. Parhaat kauhuelokuvat"
            value={name}
            onChange={(event) => setName(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 100 } }}
            required
          />

          <Button
            type="submit"
            variant="contained"
            disabled={saving}
          >
            {saving ? 'Tallennetaan...' : 'Luo lista'}
          </Button>

        </Stack>

        {/* Näytetään viestit vain silloin, kun niitä on. */}
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

      </Stack>
    </Paper>
  )
}

export default GroupMovieLists
