import { useEffect, useState } from 'react'
import axios from 'axios'
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslation } from 'react-i18next'

function AddToList({ movieId }) {
  const { t } = useTranslation()
  const [lists, setLists] = useState([])
  const [selectedListId, setSelectedListId] = useState('')
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'success' | 'error' | 'info', text }

  useEffect(() => {
    axios.get('/api/lists')
      .then((response) => {
        setLists(response.data.lists)
        if (response.data.lists.length > 0) setSelectedListId(String(response.data.lists[0].id))
      })
      .catch(() => setMessage({ type: 'error', text: t('addToList.fetchFailed') }))
  }, [])

  const handleAdd = async () => {
    setAdding(true)
    setMessage(null)
    try {
      await axios.post(`/api/lists/${selectedListId}/movies`, { tmdbId: movieId })
      setMessage({ type: 'success', text: t('addToList.added') })
    } catch (error) {
      setMessage(error.response?.status === 409
        ? { type: 'info', text: t('addToList.alreadyOnList') }
        : { type: 'error', text: t('addToList.addFailed') })
    } finally {
      setAdding(false)
    }
  }

  if (lists.length === 0 && !message) {
    return <Alert severity="info">{t('addToList.noLists')}</Alert>
  }

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1}>
        <TextField
          select
          label={t('addToList.label')}
          variant="filled"
          value={selectedListId}
          sx={{
            backgroundColor: 'white',
            width: '300px',
            borderRadius: 1,
            '& .MuiInputLabel-root': {
              color: '#555'
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: '#333'
            }
          }}
          onChange={(e) => setSelectedListId(e.target.value)}
        >
          {lists.map((list) => (
            <MenuItem key={list.id} value={String(list.id)}>{list.name}</MenuItem>
          ))}
        </TextField>
        <Button variant="contained" onClick={handleAdd} disabled={adding || !selectedListId}>
          {t('addToList.add')}
        </Button>
      </Stack>
      {message && <Alert severity={message.type}>{message.text}</Alert>}
    </Stack>
  )
}

export default AddToList
