import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import axios from 'axios'
import MessageBox from './MessageBox'
import ShareMovieDialog from '../../Movie/ShareMovieDialog'
import { useAuth } from '../../../providers/AuthProvider'
import './MessageBox.css'
import { TextField, Button, Alert, IconButton, Tooltip } from '@mui/material'
import MovieIcon from '@mui/icons-material/Movie'

function GroupChat({ groupId }) {
  const { user } = useAuth()

  const messageListRef = useRef(null)
  const loadingOlderRef = useRef(false)
  const prevHeightRef = useRef(null)

  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  const [hasMore, setHasMore] = useState(true)

  // Hakee ryhmän viestit backendistä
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
    } catch (requestError) {
      setError('Viestien hakeminen epäonnistui.')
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
      setError('Viestien hakeminen epäonnistui.')
    } finally {
      loadingOlderRef.current = false
    }
  }

  // Haetaan viestit, kun komponentti tulee näkyviin tai ryhmä vaihtuu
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
      const serverError = requestError.response?.data?.error
      setError(typeof serverError === 'string' ? serverError : 'Viestin lähetys epäonnistui.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      {messages.length === 0 ? (
        <p>Ei vielä viestejä.</p>
      ) : (
        <ul className="message-list" ref={messageListRef} onScroll={ () => {messageListRef.current.scrollTop < 50 && hasMore && fetchOlderMessages()}}>
          {messages.map((message) => (
            // Viestit ja elokuvajaot tulevat eri tauluista, joten id voi toistua: avaimeen myös tyyppi
            <MessageBox key={`${message.type}-${message.id}`} message={message} user={user} />
          ))}
        </ul>
      )}

      <form onSubmit={sendMessage} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Tooltip title="Jaa elokuva">
          <IconButton aria-label="Jaa elokuva" onClick={() => setShareOpen(true)}>
            <MovieIcon />
          </IconButton>
        </Tooltip>
        <TextField
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Kirjoita viesti..."
          size="small"
          sx={{ flex: 1 }}
        />
        <Button type="submit" variant="contained" disabled={sending || !text.trim()}>
          {sending ? 'Lähetetään...' : 'Lähetä'}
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
