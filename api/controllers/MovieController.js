import { fetchPopularMovies, searchMovies, fetchMoviesByGenre, searchPeople, fetchPersonMovies } from '../services/movieService.js'
const getPopularMovies = async (req, res, next) => {
  try {
    const popularMovies = await fetchPopularMovies()
    res.status(200).json(popularMovies)
  } catch (error) {
    res.status(500).json({ error: 'Virhe elokuvien haussa' })
  }
}

const getGenreMovies = async (req, res, next) => {
  try {
    const genreMovies = await fetchMoviesByGenre(req.params.genreId)
    res.status(200).json(genreMovies)
  } catch (error) {
    res.status(500).json({ error: 'Virhe genren elokuvien haussa' })
  }
}

const getMovieById = async (req, res, next) => {
  try {
    const { id } = req.params
    const API_TOKEN = process.env.TMDB_API_TOKEN

    const response = await fetch(
      //Lisätäänhakuun credits, videot
      `https://api.themoviedb.org/3/movie/${id}?language=fi-FI&append_to_response=credits,videos&include_video_language=fi,en`,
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

    const movies = await searchMovies(query)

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

    const people = await searchPeople(query)
    res.status(200).json(people)
  } catch (error) {
    next(error)
  }
}

const getPersonMovies = async (req, res, next) => {
  try {
    const person = await fetchPersonMovies(req.params.id)
    res.status(200).json(person)
  } catch (error) {
    next(error)
  }
}

export { getPopularMovies, getMovieById, getSearchMovies, getGenreMovies, getSearchPeople, getPersonMovies }
