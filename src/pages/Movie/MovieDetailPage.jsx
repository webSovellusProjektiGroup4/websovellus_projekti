import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { IconButton, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { useAuth } from '../../providers/AuthProvider.jsx'
import './MovieDetailPage.css'
import MovieRating from '../../components/Movie/MovieRating.jsx'
import AddToList from '../../components/Movielist/AddToList.jsx'
import { useTranslation } from 'react-i18next'

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w342'

function MovieDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { t, i18n } = useTranslation()
  const [movie, setMovie] = useState(null)

  useEffect(() => {
    try {

      axios.get(`/api/movies/${id}`).then((response) => setMovie(response.data))
    } catch (error) {
      console.error('Hakeminen epäonnistui', error)
    }
  }, [id, i18n.resolvedLanguage])

  //Otetaan toinen overflow pois

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const close = () => (location.state?.background ? navigate(-1) : navigate('/'))

  if (!movie) return <div className="movie-detail">{t('movie.loading')}</div>
  const year = movie.release_date?.slice(0, 4)
  const genres = movie.genres?.map((g) => g.name).join(', ')
  const director = movie.credits?.crew?.find((p) => p.job === 'Director')
  const cast = movie.credits?.cast?.slice(0, 6).map((p) => p.name).join(', ')

  return (
    <div className="movie-detail">
      <IconButton aria-label={t('movie.close')} onClick={close} className="movie-detail-close">
        <CloseIcon />
      </IconButton>

      <div className="movie-detail-top" >
        <img
          className="movie-card-poster"
          src={`${IMAGE_BASE_URL}${movie.poster_path}`}
          alt=""
        />

        <div>
          <Typography variant="h4" component="h1">
            {movie.title} {year && `(${year})`}
          </Typography>

          <p>{movie.overview || t('movie.noOverview')}</p>
          {genres && <p><strong>{t('movie.genres')}</strong> {genres}</p>}

          {director && <p><strong>{t('movie.director')}</strong> {director.name}</p>}
          {cast && <p><strong>{t('movie.cast')}</strong> {cast}</p>}

        </div>
      </div>
      <br></br>

      {user && (
        <div className="movie-detail-actions">
          <MovieRating movieId={movie.id} />
          <AddToList movieId={movie.id}></AddToList>
        </div>
      )}
    </div>
  )
}

export default MovieDetailPage
