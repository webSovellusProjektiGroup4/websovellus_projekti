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
import { useTranslation } from 'react-i18next'

// TMDB:n genre-id:t. Nimet tulevat käännöstiedostoista (genres.<id>).
const GENRE_IDS = [27, 35, 10749, 28, 16, 878, 53, 18]


const MAX_ACTORS = 8

const MAX_ACTOR_MOVIES = 40

function Homepage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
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
            // Näyttelijän elokuvien haku epäonnistui: näytetään muut tulokset silti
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

  // Haetaan uudelleen myös kielen vaihtuessa, jotta elokuvien nimet tulevat oikealla kielellä
  useEffect(() => {
    fetchData()
  }, [searchQuery, actorId, i18n.resolvedLanguage])

  const openActor = (actor) => {
    navigate(`/?actor=${actor.id}&name=${encodeURIComponent(actor.name)}`)
  }

  let heading = t('home.popular')
  if (actorId) heading = t('home.actorMovies', { name: actorName })
  else if (searchQuery) heading = t('home.results', { query: searchQuery })

  return (
    <>

      <h2>{heading}</h2>

      {loading && <p>{t('home.loading')}</p>}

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
            <h3>{t('home.actorMovies', { name: topActor.name })}</h3>
          </Stack>
          <MovieList movies={actorMovies} mode="table" />
        </>
      )}

      {!loading && !error && actors.length > 0 && (
        <>
          <h3>{topActor ? t('home.otherActors') : t('home.actors')}</h3>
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
        <h3>{t('home.moviesByTitle', { query: searchQuery })}</h3>
      )}

      {!loading && !error && movies.length === 0 && !topActor && (
        <p>{t('home.noMovies')}</p>
      )}

      {!loading && !error && movies.length > 0 && (
        <MovieList movies={movies} mode={movieListMode} />
      )}

      {error && (
        <div style={{ marginTop: '20px', padding: '10px', background: '#ffebee', color: 'red' }}>
          <h3>{t('home.error')}</h3>
          <p>{error}</p>
        </div>
      )}

      {!searchQuery && !actorId && GENRE_IDS.map((genreId) => (
        <GenreRow key={genreId} genreId={genreId} title={t(`genres.${genreId}`)} />
      ))}

      {(searchQuery || actorId) && (
        <Button onClick={() => navigate('/')}>
          {t('home.backToHome')}
        </Button>
      )}
    </>
  )
}

export default Homepage
