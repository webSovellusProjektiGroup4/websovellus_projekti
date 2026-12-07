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
  DialogActions
} from '@mui/material'

// Ryhmän kaikkien listojen ja avoimen listan tietojen omistaja.
// Varsinaiset listakortit, elokuvahaku ja luonti-ikkuna ovat erillisiä komponentteja.
function GroupMovieLists({ groupId, role }) {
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

  // Hae ryhmän listat ryhmän vaihtuessa.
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
        if (!cancelled) setLoadError('Ryhmän listojen hakeminen epäonnistui.')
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
        if (!cancelled) setItemsError('Listan elokuvien hakeminen epäonnistui.')
      })
      .finally(() => {
        if (!cancelled) setItemsLoading(false)
      })

    return () => { cancelled = true }
  }, [groupId, selectedListId, refreshVersion])

  function handleListCreated(newList) {
    setLists((previous) => [newList, ...previous])
    setSuccess(`Lista "${newList.name}" luotiin!`)
  }

  // Uuden elokuvan lisääminen olemassa olevaa API-reittiä käyttäen.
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

  // Säilytetään tiimikaverin tekemä arviointitoiminto ja rating-API.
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
    } catch (error) {
      window.alert(error.response?.data?.error || 'Elokuvan arviointi epäonnistui.')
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
    } catch (error) {
      window.alert(error.response?.data?.error || 'Elokuvan kommentointi epäonnistui.')
    } finally {
      setActiveAction(false)
    }
  }

  async function handleRemoveMovie(listId, itemId) {
    if (role !== 'admin' || activeAction) return
    if (!window.confirm('Haluatko varmasti poistaa tämän elokuvan listalta?')) return

    setActiveAction(true)
    try {
      await axios.delete(`/api/groups/${groupId}/lists/${listId}/items/${itemId}`)
      setListItems((previous) => previous.filter((item) => item.id !== itemId))
    } catch (error) {
      window.alert(error.response?.data?.error || 'Elokuvan poistaminen epäonnistui.')
    } finally {
      setActiveAction(false)
    }
  }



  // Suorittaa listan poistamisen vasta vahvistuksen jälkeen.
async function handleDeleteList(listId) {
  if (role !== 'admin' || activeAction) return

  setActiveAction(true)

  try {
    await axios.delete(`/api/groups/${groupId}/lists/${listId}`)

    // Poistetaan lista Reactin muistista.
    setLists((previous) =>
      previous.filter((list) => list.id !== listId)
    )

    // Jos poistettu lista oli avattuna, tyhjennetään sen tiedot.
    if (selectedListId === listId) {
      setSelectedListId(null)
      setListItems([])
    }

    // Suljetaan vahvistusikkuna.
    setListToDelete(null)

  } catch (error) {
    window.alert(
      error.response?.data?.error ||
      'Elokuvalistan poistaminen epäonnistui.'
    )
  } finally {
    setActiveAction(false)
  }
}



  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h5" component="h2">Ryhmän elokuvalistat</Typography>

        <Button variant="contained" onClick={() => setCreateDialogOpen(true)}>
          + Luo uusi elokuvalista
        </Button>

        {success && (
          <Alert severity="success" onClose={() => setSuccess('')}>{success}</Alert>
        )}
        {loadingLists && <Typography>Haetaan elokuvalistoja...</Typography>}
        {!loadingLists && loadError && <Alert severity="error">{loadError}</Alert>}
        {!loadingLists && !loadError && lists.length === 0 && (
          <Typography>Ryhmälle ei ole vielä luotu elokuvalistoja.</Typography>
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

      {/* Listan poistamisen vahvistusikkuna */}
      <Dialog
        open={listToDelete !== null}
        onClose={() => {
          if (!activeAction) setListToDelete(null)
        }}
      >
        <DialogTitle>Poistetaanko elokuvalista?</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Haluatko varmasti poistaa tämän elokuvalistan?
            Toimintoa ei voi peruuttaa.
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setListToDelete(null)}
            disabled={activeAction}
          >
            Peruuta
          </Button>

          <Button
            color="error"
            variant="contained"
            disabled={activeAction}
            onClick={() => handleDeleteList(listToDelete)}
          >
            Poista lista
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}

export default GroupMovieLists
