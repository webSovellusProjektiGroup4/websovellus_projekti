import { useEffect, useState } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import MovieList from '../Movielist/MovieList.jsx'

function GenreRow({ genreId, title }) {
  const { t, i18n } = useTranslation()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  // Haetaan uudelleen myös kielen vaihtuessa, jotta elokuvien nimet tulevat oikealla kielellä
  useEffect(() => {
    axios.get(`/api/movies/genre/${genreId}`)
      .then((response) => setMovies(response.data.results))
      .catch(() => setMovies([]))
      .finally(() => setLoading(false))
  }, [genreId, i18n.resolvedLanguage])

  if (!loading && movies.length === 0) return null

  return (
    <section>
      <h2>{title}</h2>
      {loading ? <p>{t('home.loading')}</p> : <MovieList movies={movies} mode="row" />}
    </section>
  )
}

export default GenreRow
