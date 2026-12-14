import { isGroupMember, getTimeline, addMessage, addMoviePost } from '../models/groupmessage.js'
import { fetchMovieDetails, getTmdbLanguage } from '../services/movieService.js'

const DEFAULT_LIMIT = 50
const MAX_LIMIT = 100

// Haetaan jaetun elokuvan nimi ja juliste. Jos TMDB ei vastaa, näytetään pelkkä tunniste.
const withMovieDetails = async (post, lang) => {
  try {
    const details = await fetchMovieDetails(post.tmdb_id, lang)
    return { ...post, movie: details }
  } catch (error) {
    console.error(`Elokuvan ${post.tmdb_id} tietojen haku epäonnistui:`, error.message)
    return { ...post, movie: { tmdb_id: post.tmdb_id, title: `Elokuva ${post.tmdb_id}`, poster_path: null } }
  }
}

// Palauttaa ryhmän keskustelun: tekstiviestit (type 'message') ja jaetut elokuvat (type 'movie')
// samassa listassa aikajärjestyksessä, enintään limit uusinta (?limit=, oletus 50)
const listMessages = async (req, res) => {
  try {
    if (!(await isGroupMember(req.params.groupId, req.user.id)))
      return res.status(403).json({ error: 'Et ole ryhmän jäsen' })

    const lastMessageId = Number.parseInt(req.query.beforeMessage) || null
    const lastPostId = Number.parseInt(req.query.beforePost) || null
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT)
    const rows = await getTimeline(req.params.groupId, limit, lastMessageId, lastPostId)

    const timeline = await Promise.all(rows.reverse().map(async (row) => {
      if (row.type === 'message') {
        const { tmdb_id: _tmdbId, comment: _comment, ...message } = row
        return message
      }
      const { tmdb_id: _tmdbId, content: _content, ...post } = await withMovieDetails(row, getTmdbLanguage(req))
      return post
    }))

    res.json(timeline)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const sendMessage = async (req, res) => {
  try {
    if (!req.body.content?.trim())
      return res.status(400).json({ error: 'Viesti ei voi olla tyhjä' })

    if (!(await isGroupMember(req.params.groupId, req.user.id)))
      return res.status(403).json({ error: 'Et ole ryhmän jäsen' })

    const message = await addMessage(req.params.groupId, req.user.id, req.body.content.trim())
    res.status(201).json(message)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Jakaa elokuvan ryhmään (group_posts). Body: { tmdbId, comment? }
// comment on jakajan valinnainen viesti, joka tallennetaan jaon kommentiksi (group_comments)
const shareMovie = async (req, res) => {
  try {
    const tmdbId = Number(req.body?.tmdbId)
    if (!Number.isInteger(tmdbId) || tmdbId <= 0)
      return res.status(400).json({ error: 'Virheellinen elokuvan tunniste' })

    const comment = typeof req.body?.comment === 'string' && req.body.comment.trim() !== ''
      ? req.body.comment.trim()
      : null

    if (!(await isGroupMember(req.params.groupId, req.user.id)))
      return res.status(403).json({ error: 'Et ole ryhmän jäsen' })

    // Varmistetaan, että elokuva on olemassa ennen tallennusta
    let movie
    try {
      movie = await fetchMovieDetails(tmdbId, getTmdbLanguage(req))
    } catch (error) {
      if (error.status === 404)
        return res.status(400).json({ error: 'Elokuvaa ei löytynyt' })
      throw error
    }

    const post = await addMoviePost(req.params.groupId, req.user.id, tmdbId, comment)
    res.status(201).json({ ...post, username: req.user.username, type: 'movie', movie })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export { listMessages, sendMessage, shareMovie }
