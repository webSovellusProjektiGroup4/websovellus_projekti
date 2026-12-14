import { fetchPopularMovies, searchMovies, fetchMoviesByGenre, searchPeople, fetchPersonMovies, getTmdbLanguage } from '../services/movieService.js'
const getPopularMovies = async (req, res, next) => {
  try {
    const popularMovies = await fetchPopularMovies(getTmdbLanguage(req))
    res.status(200).json(popularMovies)
  } catch (error) {
    res.status(500).json({ error: 'Virhe elokuvien haussa' })
  }
}

const getGenreMovies = async (req, res, next) => {
  try {
    const genreMovies = await fetchMoviesByGenre(req.params.genreId, getTmdbLanguage(req))
    res.status(200).json(genreMovies)
  } catch (error) {
    res.status(500).json({ error: 'Virhe genren elokuvien haussa' })
  }
}

const getMovieById = async (req, res, next) => {
  try {
    const { id } = req.params
    const API_TOKEN = process.env.TMDB_API_TOKEN
    const lang = getTmdbLanguage(req)

    const response = await fetch(
      `https://api.themoviedb.org/3/movie/${id}?language=${lang}&append_to_response=credits,videos&include_video_language=fi,en`,
      {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
      }
    )

    if (!response.ok) {
      const error = new Error(`TMDB-movie query failed (${response.status})`)
      error.status = 502
      throw error
    }

    const movie = await response.json()
    res.status(200).json(movie)
  } catch (error) {
    console.error('getPopularMovies failed:', error)
    res.status(500).json({ error: 'Virhe elokuvan haussa' })
  }
}

const getSearchMovies = async (req, res, next) => {
  try {
    const query = req.query.query?.trim()

    if (!query) {
      return res.status(400).json({
        error: 'Hakusana puuttuu'
      })
    }

    const movies = await searchMovies(query, getTmdbLanguage(req))

    res.status(200).json(movies)
  } catch (error) {
    next(error)
  }
}

const getSearchPeople = async (req, res, next) => {
  try {
    const query = req.query.query?.trim()

    if (!query) {
      return res.status(400).json({ error: 'Hakusana puuttuu' })
    }

    const people = await searchPeople(query, getTmdbLanguage(req))
    res.status(200).json(people)
  } catch (error) {
    next(error)
  }
}

const getPersonMovies = async (req, res, next) => {
  try {
    const person = await fetchPersonMovies(req.params.id, getTmdbLanguage(req))
    res.status(200).json(person)
  } catch (error) {
    next(error)
  }
}

export { getPopularMovies, getMovieById, getSearchMovies, getGenreMovies, getSearchPeople, getPersonMovies }
