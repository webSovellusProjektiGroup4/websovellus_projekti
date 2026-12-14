import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import axios from 'axios'
import MessageBox from './MessageBox'
import ShareMovieDialog from '../../Movie/ShareMovieDialog'
import { useAuth } from '../../../providers/AuthProvider'
import './MessageBox.css'
import { TextField, Button, Alert, IconButton, Tooltip } from '@mui/material'
import MovieIcon from '@mui/icons-material/Movie'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../../utils/apiErrorMessage.js'

// onMoviesChanged: kutsutaan, kun chattiin tulee uusi elokuvajako (oma tai muiden)
// scrollRequest: { postId, nonce } – vieritetään chat kyseisen jaon kohdalle
function GroupChat({ groupId, onMoviesChanged, scrollRequest }) {
  const { user } = useAuth()
  const { t } = useTranslation()

  // Uusin chatissa nähty elokuvajako. null = ensimmäistä hakua ei ole vielä tehty.
  const latestMoviePostIdRef = useRef(null)
  // Intervalli käyttää ensimmäisen renderöinnin funktiota, joten callback luetaan refistä
  const onMoviesChangedRef = useRef(onMoviesChanged)
  onMoviesChangedRef.current = onMoviesChanged
  const handledScrollRef = useRef(null)
  const [highlightedPostId, setHighlightedPostId] = useState(null)

  const messageListRef = useRef(null)
  const loadingOlderRef = useRef(false)
  const prevHeightRef = useRef(null)

  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  const [hasMore, setHasMore] = useState(true)

  async function fetchMessages() {
    try {
      const response = await axios.get(`/api/groups/${groupId}/messages`)
      // Lisätään loppuun vain rivit, joita listassa ei vielä ole
      setMessages(prev => {
        const existing = new Set(prev.map(m => `${m.type}-${m.id}`))
        const newRows = response.data.filter(m => !existing.has(`${m.type}-${m.id}`))
        if (newRows.length === 0) return prev
        return [...prev, ...newRows]
      })

      // Kerrotaan sivulle, jos uusimpien joukossa on uusi elokuvajako
      const latestMoviePostId = Math.max(
        0,
        ...response.data.filter((m) => m.type === 'movie').map((m) => m.id)
      )
      const previousLatest = latestMoviePostIdRef.current
      if (previousLatest !== null && latestMoviePostId > previousLatest) {
        onMoviesChangedRef.current?.()
      }
      latestMoviePostIdRef.current = Math.max(previousLatest ?? 0, latestMoviePostId)
    } catch (requestError) {
      setError(t('chat.fetchFailed'))
    }
  }

  async function fetchOlderMessages() {
    if (loadingOlderRef.current) {
      return
    } else {
      loadingOlderRef.current = true
    }
    // Lista on vanhin ensin, joten ensimmäinen kutakin tyyppiä on vanhin ladattu
    const oldestMessage = messages.find(m => m.type === 'message')
    const oldestPost = messages.find(m => m.type === 'movie')

    try {
      const response = await axios.get(`/api/groups/${groupId}/messages?beforeMessage=${oldestMessage?.id}&beforePost=${oldestPost?.id}`)
      if (response.data.length < 50) {
        setHasMore(false)
      }
      prevHeightRef.current = messageListRef.current.scrollHeight
      setMessages(prev => [...response.data, ...prev])
    } catch (requestError) {
      setError(t('chat.fetchFailed'))
    } finally {
      loadingOlderRef.current = false
    }
  }

  useEffect(() => {
    fetchMessages()
    const interval = setInterval(fetchMessages, 5000)
    return () => clearInterval(interval)
  }, [groupId])

  useLayoutEffect(() => {
    if (messageListRef.current === null) {
      return
    }
    if (prevHeightRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight - prevHeightRef.current
      prevHeightRef.current = null
    } else {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight
    }
  },  [messages])

  // Vieritetään pyydetyn jaon kohdalle. Jos jako on vanhempi kuin ladatut viestit,
  // ladataan vanhempia viestejä, kunnes se löytyy tai viestit loppuvat.
  useEffect(() => {
    if (!scrollRequest || handledScrollRef.current === scrollRequest.nonce) {
      return
    }

    const element = document.getElementById(`chat-movie-${scrollRequest.postId}`)
    if (element) {
      handledScrollRef.current = scrollRequest.nonce
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setHighlightedPostId(scrollRequest.postId)
      return
    }

    if (hasMore && messages.length > 0) {
      fetchOlderMessages()
    } else if (messages.length > 0) {
      handledScrollRef.current = scrollRequest.nonce
    }
  }, [scrollRequest, messages, hasMore])

  // Korostus poistuu kahden sekunnin päästä
  useEffect(() => {
    if (highlightedPostId === null) {
      return
    }
    const timeout = setTimeout(() => setHighlightedPostId(null), 2000)
    return () => clearTimeout(timeout)
  }, [highlightedPostId])

  async function sendMessage(event) {
    event.preventDefault()
    setError('')

    const cleanText = text.trim()
    if (cleanText === '') {
      return
    }

    setSending(true)

    try {
      await axios.post(`/api/groups/${groupId}/messages`, {
        content: cleanText
      })
      setText('')
      // Haetaan lista uudelleen, jotta uusi viesti näkyy
      await fetchMessages()
    } catch (requestError) {
      setError(apiErrorMessage(requestError, t('chat.sendFailed')))
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      {messages.length === 0 ? (
        <p>{t('chat.noMessages')}</p>
      ) : (
        <ul className="message-list" ref={messageListRef} onScroll={ () => {messageListRef.current.scrollTop < 50 && hasMore && fetchOlderMessages()}}>
          {messages.map((message) => (
            // Viestit ja elokuvajaot tulevat eri tauluista, joten id voi toistua: avaimeen myös tyyppi
            <MessageBox
              key={`${message.type}-${message.id}`}
              message={message}
              user={user}
              highlighted={message.type === 'movie' && message.id === highlightedPostId}
            />
          ))}
        </ul>
      )}

      <form onSubmit={sendMessage} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Tooltip title={t('chat.shareMovie')}>
          <IconButton aria-label={t('chat.shareMovie')} onClick={() => setShareOpen(true)}>
            <MovieIcon />
          </IconButton>
        </Tooltip>
        <TextField
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t('chat.placeholder')}
          size="small"
          sx={{ flex: 1 }}
        />
        <Button type="submit" variant="contained" disabled={sending || !text.trim()}>
          {sending ? t('chat.sending') : t('chat.send')}
        </Button>
      </form>

      {error && <Alert severity="error">{error}</Alert>}

      <ShareMovieDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        groupId={groupId}
        onShared={fetchMessages}
      />
    </div>
  )
}

export default GroupChat
