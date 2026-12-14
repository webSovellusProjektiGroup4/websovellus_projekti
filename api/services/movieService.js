const API_TOKEN = process.env.TMDB_API_TOKEN

// Selvittää pyynnön Accept-Language-otsakkeesta, millä kielellä TMDB:n tiedot haetaan.
// Frontend lähettää otsakkeena käyttäjän valitseman kielen (fi tai en).
const getTmdbLanguage = (req) =>
  req.get('Accept-Language')?.toLowerCase().startsWith('en') ? 'en-US' : 'fi-FI'

const fetchPopularMovies = async (lang = 'fi-FI') => {
   const response = await fetch(
     `https://api.themoviedb.org/3/movie/popular?language=${lang}`,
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

const fetchMoviesByGenre = async (genreId, lang = 'fi-FI') => {
  const params = new URLSearchParams({
    with_genres: genreId,
    sort_by: 'popularity.desc',
    language: lang,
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

const searchMovies = async (query, lang = 'fi-FI') => {
  const response = await fetch(
    `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&language=${lang}`,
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
const searchPeople = async (query, lang = 'fi-FI') => {
  const response = await fetch(
    `https://api.themoviedb.org/3/search/person?query=${encodeURIComponent(query)}&language=${lang}`,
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
const fetchPersonMovies = async (personId, lang = 'fi-FI') => {
  const response = await fetch(
    `https://api.themoviedb.org/3/person/${personId}?language=${lang}&append_to_response=movie_credits`,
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

// Välimuistin avaimessa on mukana kieli, jotta suomen- ja englanninkieliset nimet eivät sekoitu.
const fetchMovieDetails = async (tmdbId, lang = 'fi-FI') => {
  const cacheKey = `${Number(tmdbId)}-${lang}`
  const cached = movieDetailsCache.get(cacheKey)
  if (cached) {
    return cached
  }

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${tmdbId}?language=${lang}`,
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


  const details = {
    tmdb_id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date
  }

  if (movieDetailsCache.size >= MAX_CACHED_MOVIES) {
    movieDetailsCache.clear()
  }

  movieDetailsCache.set(cacheKey, details)

  return details

}


export { fetchPopularMovies, searchMovies, fetchMovieDetails, fetchMoviesByGenre, searchPeople, fetchPersonMovies, getTmdbLanguage }