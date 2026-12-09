import { useState, useEffect } from 'react'
import axios from 'axios'
import './Homepage.css'
import MovieList from '../components/Movielist/MovieList.jsx'
import MovieSearch from '../components/Movie/MovieSearch.jsx'
import { useAuth } from '../providers/AuthProvider.jsx'
import GroupsButton from '../components/Group/GroupsButton.jsx'
import { Avatar, Button, Chip, Stack } from '@mui/material'
import { useNavigate, useSearchParams } from 'react-router-dom'
import GenreRow from '../components/Etusivu/GenreRow.jsx'

const GENRES = [
  { id: 27, name: 'Kauhu' },
  { id: 35, name: 'Komedia' },
  { id: 10749, name: 'Romantiikka' },
  { id: 28, name: 'Toiminta' },
  { id: 16, name: 'Animaatio' },
  { id: 878, name: 'Scifi' },
  { id: 53, name: 'Jännitys' },
  { id: 18, name: 'Draama' }
]


const MAX_ACTORS = 8

const MAX_ACTOR_MOVIES = 40

function Homepage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [movies, setMovies] = useState([])
  const [actors, setActors] = useState([])
  const [topActor, setTopActor] = useState(null)
  const [actorMovies, setActorMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [movieListMode, setMovieListMode] = useState('row')
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') ?? ''
  const actorId = searchParams.get('actor') ?? ''
  const actorName = searchParams.get('name') ?? ''

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    setActors([])
    setTopActor(null)
    setActorMovies([])

    try {
      if (actorId) {
        const response = await axios.get(`/api/movies/people/${actorId}/movies`)
        setMovies(response.data.results)
        setMovieListMode('table')
      } else if (searchQuery) {
        const [movieResponse, peopleResponse] = await Promise.all([
          axios.get('/api/movies/search', { params: { query: searchQuery } }),
          axios.get('/api/movies/people/search', { params: { query: searchQuery } })
            .catch(() => null)
        ])

        setMovies(movieResponse.data.results)
        setMovieListMode('table')

        const people = peopleResponse?.data?.results ?? []
        const foundActors = people
          .filter((person) => person.known_for_department === 'Acting')
          .slice(0, MAX_ACTORS)

        const normalizedQuery = searchQuery.toLowerCase()
        const matchingActor = foundActors.find((actor) =>
          actor.name.toLowerCase().includes(normalizedQuery)
        )

        if (matchingActor) {
          try {
            const actorResponse = await axios.get(`/api/movies/people/${matchingActor.id}/movies`)
            setTopActor(matchingActor)
            setActorMovies(actorResponse.data.results.slice(0, MAX_ACTOR_MOVIES))
          } catch {
          }
        }

        setActors(foundActors.filter((actor) => actor.id !== matchingActor?.id))
      } else {
        const response = await axios.get('/api/movies/popular')
        setMovies(response.data.results)
        setMovieListMode('row')       
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [searchQuery, actorId])

  const openActor = (actor) => {
    navigate(`/?actor=${actor.id}&name=${encodeURIComponent(actor.name)}`)
  }

  let heading = 'Suositut elokuvat'
  if (actorId) heading = `Näyttelijän ${actorName} elokuvat`
  else if (searchQuery) heading = `Hakutulokset: ${searchQuery}`

  return (
    <>

      <h2>{heading}</h2>

      {loading && <p>Loading...</p>}

      {!loading && !error && topActor && actorMovies.length > 0 && (
        <>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Avatar
              alt={topActor.name}
              src={topActor.profile_path
                ? `https://image.tmdb.org/t/p/w185${topActor.profile_path}`
                : undefined}
              sx={{ width: 56, height: 56 }}
            />
            <h3>Näyttelijän {topActor.name} elokuvat</h3>
          </Stack>
          <MovieList movies={actorMovies} mode="table" />
        </>
      )}

      {!loading && !error && actors.length > 0 && (
        <>
          <h3>{topActor ? 'Muut näyttelijät' : 'Näyttelijät'}</h3>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 2 }}>
            {actors.map((actor) => (
              <Chip
                key={actor.id}
                label={actor.name}
                onClick={() => openActor(actor)}
                avatar={
                  <Avatar
                    alt={actor.name}
                    src={actor.profile_path
                      ? `https://image.tmdb.org/t/p/w92${actor.profile_path}`
                      : undefined}
                  />
                }
              />
            ))}
          </Stack>
        </>
      )}

      {!loading && !error && searchQuery && (topActor || actors.length > 0) && (
        <h3>Elokuvat nimellä &quot;{searchQuery}&quot;</h3>
      )}

      {!loading && !error && movies.length === 0 && !topActor && (
        <p>Elokuvia ei löytynyt.</p>
      )}

      {!loading && !error && movies.length > 0 && (
        <MovieList movies={movies} mode={movieListMode} />
      )}

      {error && (
        <div style={{ marginTop: '20px', padding: '10px', background: '#ffebee', color: 'red' }}>
          <h3>Error:</h3>
          <p>{error}</p>
        </div>
      )}

      {!searchQuery && !actorId && GENRES.map((genre) => (
        <GenreRow key={genre.id} genreId={genre.id} title={genre.name} />
      ))}

      {(searchQuery || actorId) && (
        <Button onClick={() => navigate('/')}>
          Takaisin etusivulle
        </Button>
      )}
    </>
  )
}

export default Homepage
