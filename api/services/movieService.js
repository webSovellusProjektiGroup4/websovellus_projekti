const API_TOKEN = process.env.TMDB_API_TOKEN

const fetchPopularMovies = async () => {
   const response = await fetch(
     `https://api.themoviedb.org/3/movie/popular?language=fi-FI`,
     { headers: { Authorization: `Bearer ${API_TOKEN}` } }
   );
    if(!response.ok){
        const error = new Error(`TMDB-haku epäonnistui (${response.status})`)
        error.status = 502
        throw error

    }
        const movies = await response.json();
        return movies

}

const fetchMoviesByGenre = async (genreId) => {
  const params = new URLSearchParams({
    with_genres: genreId,
    sort_by: 'popularity.desc',
    language: 'fi-FI',
    'vote_count.gte': 20
  })

  const response = await fetch(
    `https://api.themoviedb.org/3/discover/movie?${params}`,
    { headers: { Authorization: `Bearer ${API_TOKEN}` } }
  )

  if (!response.ok) {
    const error = new Error(`TMDB-haku epäonnistui (${response.status})`)
    error.status = 502
    throw error
  }

  const movies = await response.json()
  return movies
}

const searchMovies = async (query) => {
  const response = await fetch(
    `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&language=fi-FI`,
    {
      headers: {
        Authorization: `Bearer ${API_TOKEN}`
      }
    }
  )

  if(!response.ok) {
    const error = new Error(`TMDB-haku epäonnistui (${response.status})`)
    error.status = 502
    throw error
  }

  const movies = await response.json()
  return movies
}

// Näyttelijähaku TMDB:stä
const searchPeople = async (query) => {
  const response = await fetch(
    `https://api.themoviedb.org/3/search/person?query=${encodeURIComponent(query)}&language=fi-FI`,
    { headers: { Authorization: `Bearer ${API_TOKEN}` } }
  )

  if (!response.ok) {
    const error = new Error(`TMDB-haku epäonnistui (${response.status})`)
    error.status = 502
    throw error
  }

  return response.json()
}

// Näyttelijän tiedot ja elokuvat, joissa hän on näytellyt
const fetchPersonMovies = async (personId) => {
  const response = await fetch(
    `https://api.themoviedb.org/3/person/${personId}?language=fi-FI&append_to_response=movie_credits`,
    { headers: { Authorization: `Bearer ${API_TOKEN}` } }
  )

  if (!response.ok) {
    const error = new Error(`Näyttelijän haku epäonnistui (${response.status})`)
    error.status = response.status === 404 ? 404 : 502
    throw error
  }

  const person = await response.json()

  // Poistetaan tuplat (sama elokuva voi olla mukana useaan kertaan eri rooleilla)
  // ja järjestetään suosituimmasta alkaen.
  const seen = new Set()
  const movies = (person.movie_credits?.cast ?? [])
    .filter((movie) => {
      if (seen.has(movie.id)) return false
      seen.add(movie.id)
      return true
    })
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))

  return {
    id: person.id,
    name: person.name,
    profile_path: person.profile_path,
    results: movies
  }
}

// Muistissa pidettävä välimuisti elokuvien nimille ja julisteille.
// Ryhmächat hakee viestit 5 s välein, joten ilman tätä sama elokuva haettaisiin TMDB:stä jatkuvasti.
const movieDetailsCache = new Map()
const MAX_CACHED_MOVIES = 1000

const fetchMovieDetails = async (tmdbId) => {
  const cached = movieDetailsCache.get(Number(tmdbId))
  if (cached) {
    return cached
  }

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${tmdbId}?language=fi-FI`,
    {
      headers: {
        Authorization: `Bearer ${API_TOKEN}`
      }
    }
  )

  if (!response.ok) {
    const error = new Error(
      `Elokuvan tietojen hakeminen epäonnistui (${response.status})`
    )
    // 404 = elokuvaa ei ole TMDB:ssä, muut virheet ovat TMDB:n päässä
    error.status = response.status === 404 ? 404 : 502
    throw error
  }

  const movie = await response.json()


  // Tallennetaan elokuvan tiedot välimuistia varten.
  const details = {
    tmdb_id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date
  }

  // Tyhjennetään välimuisti, jos se kasvaa liian suureksi.
  if (movieDetailsCache.size >= MAX_CACHED_MOVIES) {
    movieDetailsCache.clear()
  }

  // Tallennetaan elokuva välimuistiin.
  movieDetailsCache.set(movie.id, details)

  // Palautetaan elokuvan tiedot.
  return details

}


export { fetchPopularMovies, searchMovies, fetchMovieDetails, fetchMoviesByGenre, searchPeople, fetchPersonMovies }