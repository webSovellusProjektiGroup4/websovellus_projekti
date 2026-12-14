import MovieCard from '../Movie/MovieCard.jsx'
import MoviePosterCard from '../Movie/MoviePosterCard.jsx'
import './MovieList.css'
import { useTranslation } from 'react-i18next'

function MovieList({ movies, mode }) {
  const { t } = useTranslation()

  if (!movies || movies.length === 0) {
    return <p>{t('movie.noMovies')}</p>
  }

  // rivi, täydet kortit (arvostelut, kuvaus, listalle lisääminen)
  if (mode === 'row') {
    return (
      <div className="movie-list">
        {movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
      </div>
    )
  }

  // ruudukko,  pelkät julisteet
  return (
    <div className="movie-grid">
      {movies.map((movie) => <MoviePosterCard key={movie.id} movie={movie} />)}
    </div>
  )
}

export default MovieList
