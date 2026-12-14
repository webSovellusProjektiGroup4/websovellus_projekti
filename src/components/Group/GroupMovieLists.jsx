import { useEffect, useState } from 'react'
import axios from 'axios'
import CreateMovieListDialog from './movielist/CreateMovieListDialog.jsx'
import GroupMovieListCard from './movielist/GroupMovieListCard.jsx'
import {
  Alert,
  Button,
  Paper,
  Stack,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../utils/apiErrorMessage.js'

// Ryhmän kaikkien listojen ja avoimen listan tietojen omistaja.
// Varsinaiset listakortit, elokuvahaku ja luonti-ikkuna ovat erillisiä komponentteja.
function GroupMovieLists({ groupId, role }) {
  const { t, i18n } = useTranslation()
  const [lists, setLists] = useState([])
  const [loadingLists, setLoadingLists] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [success, setSuccess] = useState('')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)

  const [selectedListId, setSelectedListId] = useState(null)
  const [listItems, setListItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [itemsError, setItemsError] = useState('')
  const [listToDelete, setListToDelete] = useState(null)
  
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [activeAction, setActiveAction] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoadingLists(true)
    setLoadError('')
    setLists([])
    setSelectedListId(null)
    setListItems([])
    setSuccess('')

    axios.get(`/api/groups/${groupId}/lists`)
      .then((response) => {
        if (!cancelled) setLists(response.data.lists ?? [])
      })
      .catch(() => {
        if (!cancelled) setLoadError(t('groupLists.fetchFailed'))
      })
      .finally(() => {
        if (!cancelled) setLoadingLists(false)
      })

    return () => { cancelled = true }
  }, [groupId])

  // Lista tyhjennetään vain, kun avattu lista vaihtuu.
  useEffect(() => {
    setListItems([])
    setItemsError('')
    setItemsLoading(selectedListId !== null)
  }, [groupId, selectedListId])

  // Lisäys ja arviointi päivittävät listan hiljaa taustalla.
  // Siivous estää edellisen listan myöhäistä vastausta ylikirjoittamasta uutta listaa.
  useEffect(() => {
    let cancelled = false
    if (selectedListId === null) return () => { cancelled = true }

    axios.get(`/api/groups/${groupId}/lists/${selectedListId}/items`)
      .then((response) => {
        if (cancelled) return
        setListItems(response.data.items ?? [])
        setItemsError('')
      })
      .catch(() => {
        if (!cancelled) setItemsError(t('groupLists.itemsFetchFailed'))
      })
      .finally(() => {
        if (!cancelled) setItemsLoading(false)
      })

    return () => { cancelled = true }
  }, [groupId, selectedListId, refreshVersion, i18n.resolvedLanguage])

  function handleListCreated(newList) {
    setLists((previous) => [newList, ...previous])
    setSuccess(t('lists.created', { name: newList.name }))
  }

  async function handleAddMovie(listId, movie) {
    await axios.post(`/api/groups/${groupId}/lists/${listId}/items`, {
      tmdbId: movie.id
    })
    setRefreshVersion((version) => version + 1)
  }

  function updateItem(itemId, changes) {
    setListItems((previous) =>
      previous.map((item) => item.id === itemId ? { ...item, ...changes } : item))
  }

  async function handleRateMovie(listId, itemId, rating) {
    if (activeAction) return
    setActiveAction(true)
    // Tähdet päivittyvät heti, keskiarvo taustahaun jälkeen.
    updateItem(itemId, { my_rating: rating })
    try {
      await axios.put(
        `/api/groups/${groupId}/lists/${listId}/items/${itemId}/rating`,
        { rating }
      )
      setToast(t('groupLists.ratingSaved'))
    } catch (error) {
      window.alert(apiErrorMessage(error, t('groupLists.rateFailed')))
    } finally {
      setRefreshVersion((version) => version + 1)
      setActiveAction(false)
    }
  }

  async function handleSaveComment(listId, itemId, comment) {
    if (activeAction) return
    setActiveAction(true)
    try {
      const response = await axios.put(
        `/api/groups/${groupId}/lists/${listId}/items/${itemId}/comment`,
        { comment }
      )
      updateItem(itemId, { my_comment: response.data.comment })
      setRefreshVersion((version) => version + 1)
      setToast(response.data.comment ? t('groupLists.commentSaved') : t('groupLists.commentRemoved'))
    } catch (error) {
      window.alert(apiErrorMessage(error, t('groupLists.commentFailed')))
    } finally {
      setActiveAction(false)
    }
  }

  async function handleRemoveMovie(listId, itemId) {
    if (role !== 'admin' || activeAction) return
    if (!window.confirm(t('groupLists.removeMovieConfirm'))) return

    setActiveAction(true)
    try {
      await axios.delete(`/api/groups/${groupId}/lists/${listId}/items/${itemId}`)
      setListItems((previous) => previous.filter((item) => item.id !== itemId))
    } catch (error) {
      window.alert(apiErrorMessage(error, t('groupLists.removeMovieFailed')))
    } finally {
      setActiveAction(false)
    }
  }



async function handleDeleteList(listId) {
  if (role !== 'admin' || activeAction) return

  setActiveAction(true)

  try {
    await axios.delete(`/api/groups/${groupId}/lists/${listId}`)

    setLists((previous) =>
      previous.filter((list) => list.id !== listId)
    )

    if (selectedListId === listId) {
      setSelectedListId(null)
      setListItems([])
    }

    setListToDelete(null)

  } catch (error) {
    window.alert(apiErrorMessage(error, t('groupLists.deleteFailed')))
  } finally {
    setActiveAction(false)
  }
}



  return (
    <Paper className="group-movie-lists" sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack spacing={2}>
        <Typography variant="h5" component="h2">{t('groupLists.title')}</Typography>

        <Button variant="contained" onClick={() => setCreateDialogOpen(true)}>
          {t('groupLists.createNew')}
        </Button>

        {success && (
          <Alert severity="success" onClose={() => setSuccess('')}>{success}</Alert>
        )}
        {loadingLists && <Typography>{t('groupLists.loading')}</Typography>}
        {!loadingLists && loadError && <Alert severity="error">{loadError}</Alert>}
        {!loadingLists && !loadError && lists.length === 0 && (
          <Typography>{t('groupLists.none')}</Typography>
        )}

        {!loadingLists && !loadError && lists.map((list) => (
          <GroupMovieListCard
            key={list.id}
            list={list}
            role={role}
            open={selectedListId === list.id}
            onToggle={() => setSelectedListId((current) => current === list.id ? null : list.id)}
            onDelete={() => {
                if (role !== 'admin' || activeAction) return

                setListToDelete(list.id)
              }}
            items={selectedListId === list.id ? listItems : []}
            loading={itemsLoading}
            error={itemsError}
            actionLoading={activeAction}
            onAddMovie={(movie) => handleAddMovie(list.id, movie)}
            onRateMovie={(itemId, rating) => handleRateMovie(list.id, itemId, rating)}
            onRemoveMovie={(itemId) => handleRemoveMovie(list.id, itemId)}
            onSaveComment={(itemId, comment) => handleSaveComment(list.id, itemId, comment)}
          />
        ))}
      </Stack>

      <CreateMovieListDialog
        groupId={groupId}
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={handleListCreated}
      />

      <Dialog
        open={listToDelete !== null}
        onClose={() => {
          if (!activeAction) setListToDelete(null)
        }}
      >
        <DialogTitle>{t('groupLists.deleteTitle')}</DialogTitle>

        <DialogContent>
          <DialogContentText>
            {t('groupLists.deleteText')}
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setListToDelete(null)}
            disabled={activeAction}
          >
            {t('common.cancel')}
          </Button>

          <Button
            color="error"
            variant="contained"
            disabled={activeAction}
            onClick={() => handleDeleteList(listToDelete)}
          >
            {t('lists.delete')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast !== ''}
        autoHideDuration={2500}
        onClose={() => setToast('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToast('')}>
          {toast}
        </Alert>
      </Snackbar>
    </Paper>
  )
}

export default GroupMovieLists
