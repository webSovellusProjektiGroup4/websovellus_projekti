
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../utils/apiErrorMessage.js'

function useMovieLists(user) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [lists, setLists] = useState([])
  const [loadingLists, setLoadingLists] = useState(true)

  const [openListId, setOpenListId] = useState(null)
  const [listMovies, setListMovies] = useState([])
  const [moviesLoading, setMoviesLoading] = useState(false)
  const [moviesError, setMoviesError] = useState('')

  const [editingListId, setEditingListId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editVisibility, setEditVisibility] = useState('private')

  const [actionError, setActionError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const fetchLists = useCallback(async () => {
    setLoadingLists(true)

    try {
      const response = await axios.get('/api/lists')
      setLists(response.data.lists)
    } catch (err) {
      setError(t('lists.fetchFailed'))
    } finally {
      setLoadingLists(false)
    }
  }, [t])

  useEffect(() => {
    if (user) {
      fetchLists()
    } else {
      setLists([])
      setLoadingLists(false)
    }
  }, [user, fetchLists])

  const handleSubmit = async (event) => {
    event.preventDefault()

    const cleanName = name.trim()

    if (!cleanName) {
      setError(t('lists.nameRequired'))
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await axios.post('/api/lists', {
        name: cleanName,
        visibility
      })

      setSuccess(t('lists.created', { name: response.data.list.name }))
      setName('')
      await fetchLists()
    } catch (err) {
      setError(apiErrorMessage(err, t('lists.createFailed')))
    } finally {
      setSaving(false)
    }
  }

  const handleOpenList = async (listId) => {
    if (openListId === listId) {
      setOpenListId(null)
      return
    }

    setOpenListId(listId)
    setMoviesLoading(true)
    setMoviesError('')
    setListMovies([])

    try {
      const response = await axios.get(
        `/api/lists/${listId}/movies`
      )

      setListMovies(response.data.movies)
    } catch (err) {
      setMoviesError(t('lists.moviesFetchFailed'))
    } finally {
      setMoviesLoading(false)
    }
  }

  const startEditing = (list) => {
    setEditingListId(list.id)
    setEditName(list.name)
    setEditVisibility(list.visibility)
    setActionError('')
  }

  const handleUpdateList = async (listId) => {
    setActionLoading(true)
    setActionError('')

    try {
      await axios.put(`/api/lists/${listId}`, {
        name: editName.trim(),
        visibility: editVisibility
      })

      setEditingListId(null)
      await fetchLists()
    } catch (err) {
      setActionError(t('lists.updateFailed'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteList = async (listId) => {
    const confirmed = window.confirm(t('lists.deleteConfirm'))

    if (!confirmed) return

    setActionLoading(true)
    setActionError('')

    try {
      await axios.delete(`/api/lists/${listId}`)

      if (openListId === listId) {
        setOpenListId(null)
        setListMovies([])
      }

      if (editingListId === listId) {
        setEditingListId(null)
      }

      await fetchLists()
    } catch (err) {
      setActionError(t('lists.deleteFailed'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleRemoveMovie = async (listId, tmdbId) => {
    setActionLoading(true)
    setActionError('')

    try {
      await axios.delete(
        `/api/lists/${listId}/movies/${tmdbId}`
      )

      setListMovies((currentMovies) =>
        currentMovies.filter(
          (movie) => movie.tmdb_id !== tmdbId
        )
      )
    } catch (err) {
      setActionError(t('lists.removeMovieFailed'))
    } finally {
      setActionLoading(false)
    }
  }

  const handleCopyShareLink = async (listId) => {
    const shareUrl =
      `${window.location.origin}/shared/lists/${listId}`

    try {
      await navigator.clipboard.writeText(shareUrl)
      window.alert(t('lists.linkCopied'))
    } catch (err) {
      window.prompt(t('lists.copyLinkPrompt'), shareUrl)
    }
  }

  return {
    name,
    setName,
    visibility,
    setVisibility,
    saving,
    error,
    success,
    lists,
    loadingLists,
    openListId,
    listMovies,
    moviesLoading,
    moviesError,
    editingListId,
    setEditingListId,
    editName,
    setEditName,
    editVisibility,
    setEditVisibility,
    actionError,
    actionLoading,
    handleSubmit,
    handleOpenList,
    startEditing,
    handleUpdateList,
    handleDeleteList,
    handleRemoveMovie,
    handleCopyShareLink
  }
}

export default useMovieLists
