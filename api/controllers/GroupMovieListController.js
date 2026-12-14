import {
  createGroupMovieList,
  getGroupMovieLists,
  getGroupMovieListItems,
  addGroupMovieListItem,
  removeGroupMovieListItem,
  deleteGroupMovieList,
  rateGroupMovieListItem,
  commentGroupMovieListItem
} from '../models/GroupMovieList.js'
import { fetchMovieDetails, getTmdbLanguage } from '../services/movieService.js'

const createGroupMovieListController = async (req, res, next) => {
  try {
    const groupId = Number(req.params.groupId)

    const userId = req.user.id

    const name = typeof req.body.name === 'string'
      ? req.body.name.trim()
      : ''

    if (!Number.isSafeInteger(groupId) || groupId < 1) {
      return res.status(400).json({
        error: 'Ryhmän tunniste ei ole kelvollinen.'
      })
    }

    if (name.length === 0 || name.length > 100) {
      return res.status(400).json({
        error: 'Listan nimen tulee olla 1–100 merkkiä pitkä.'
      })
    }

    const list = await createGroupMovieList(groupId, userId, name)

    // Jos listaa ei luotu, käyttäjä ei kuulu ryhmään.
    if (list === null) {
      return res.status(403).json({
        error: 'Vain ryhmän jäsen voi luoda listoja.'
      })
    }

    return res.status(201).json({ list })

  } catch (error) {
    next(error)
  }
}

const getGroupMovieListsController = async (req, res, next) => {
  try {
    const groupId = Number(req.params.groupId)

    const userId = req.user.id

    if (!Number.isSafeInteger(groupId) || groupId < 1) {
      return res.status(400).json({
        error: 'Ryhmän tunniste ei ole kelvollinen.'
      })
    }

    const lists = await getGroupMovieLists(groupId, userId)

    return res.status(200).json({ lists })

  } catch (error) {
    next(error)
  }
}

const getGroupMovieListItemsController = async (req, res, next) => {
  try {

    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)

    const userId = req.user.id

    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1
    ) {
      return res.status(400).json({
        error: 'Ryhmän tai listan tunniste ei ole kelvollinen.'
      })
    }

    const items = await getGroupMovieListItems(groupId, listId, userId)

    const movies = await Promise.all(
      items.map(async (item) => {
        try {
          const details = await fetchMovieDetails(item.tmdb_id, getTmdbLanguage(req))

          return { ...item, ...details }

        } catch (error) {
        // Yhden elokuvan hakuvirhe ei estä muiden näyttämistä.
          console.error('Elokuvan tietojen haku epäonnistui:', error)

          return {
            ...item,
            title: 'Elokuvan tietoja ei saatavilla',
            poster_path: null
          }
        }
      })
    )
    return res.status(200).json({ items: movies })

  } catch (error) {

    next(error)
  }
}

const addGroupMovieListItemController = async (req, res, next) => {
  try {
    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)

    const userId = req.user.id

    const tmdbId  = Number(req.body.tmdbId)

    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(tmdbId) || tmdbId < 1
    ) {
      return res.status(400).json({
        error: 'Ryhmän, listan tai elokuvan tunniste ei ole kelvollinen.'
      })
    }

    const item = await addGroupMovieListItem(
      groupId,
      listId,
      userId,
      tmdbId
    )

    if (item === null) {
      return res.status(409).json({
        error: 'Elokuvaa ei lisätty. Se voi olla jo listalla tai sinulla ei ole oikeutta lisätä sitä.'
      })
    }

    return res.status(201).json({ item })

  } catch (error) {
    next(error)
  }
}

const rateGroupMovieListItemController = async (req, res, next) => {
  try {

    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)
    const itemId = Number(req.params.itemId)
    const rating = Number(req.body.rating)
    const userId = req.user.id

    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(itemId) || itemId < 1
    ) {
      return res.status(400).json({
        error: 'Virheellinen ryhmän, listan tai elokuvan tunniste.'
      })
    }
    if (
      !Number.isInteger(rating) || rating < 1 || rating > 5
    ) {
      return res.status(400).json({
        error: 'Arvion pitää olla kokonaisluku väliltä 1-5'
      })
    }

    const addedReview = await rateGroupMovieListItem(
      groupId,
      listId,
      itemId,
      userId,
      rating
    )

    if (addedReview === null) {
      return res.status(403).json({
        error: 'Elokuvaa ei voitu arvioida.'
      })
    }

    res.status(200).json({
      rating: addedReview.rating,
      comment: addedReview.comment,
      updated_at: addedReview.updated_at
    })

  } catch (error) {
    next(error)
  }
}

const commentGroupMovieListItemController = async (req, res, next) => {
  try {

    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)
    const itemId = Number(req.params.itemId)
    const rawComment = req.body.comment
    const userId = req.user.id

    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(itemId) || itemId < 1
    ) {
      return res.status(400).json({
        error: 'Virheellinen ryhmän, listan tai elokuvan tunniste.'
      })
    }

    // Tyhjä tai puuttuva kommentti tallennetaan nullina eli kommentti poistuu.
    let comment = null
    if (rawComment !== undefined && rawComment !== null) {
      if (typeof rawComment !== 'string') {
        return res.status(400).json({
          error: 'Kommentin pitää olla tekstiä.'
        })
      }
      const trimmed = rawComment.trim()
      if (trimmed.length > 0) {
        comment = trimmed
      }
    }

    const updatedReview = await commentGroupMovieListItem(
      groupId,
      listId,
      itemId,
      userId,
      comment
    )

    if (updatedReview === null) {
      return res.status(404).json({
        error: 'Arviota ei löytynyt. Anna ensin tähtiarvio.'
      })
    }

    res.status(200).json({
      rating: updatedReview.rating,
      comment: updatedReview.comment,
      updated_at: updatedReview.updated_at
    })

  } catch (error) {
    next(error)
  }
}

const removeGroupMovieListItemController = async (req, res, next) => {
  try {

    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)
    const itemId = Number(req.params.itemId)

    const userId = req.user.id

    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(itemId) || itemId < 1
    ) {
      return res.status(400).json({
        error: 'Virheellinen ryhmän, listan tai elokuvan tunniste.'
      })
    }

    const removedItem = await removeGroupMovieListItem(
      groupId,
      listId,
      itemId,
      userId
    )

    if (removedItem === null) {
      return res.status(403).json({
        error: 'Elokuvaa ei voitu poistaa. Tarkista ylläpitäjän oikeudet.'
      })
    }

    return res.status(200).json({
      message: 'Elokuva poistettu listalta.'
    })

  } catch (error) {
    next(error)
  }
}

const deleteGroupMovieListController = async (req, res, next) => {
  try {

    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)

    const userId = req.user.id

    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1
    ) {
      return res.status(400).json({
        error: 'Ryhmän tai listan tunniste ei ole kelvollinen.'
      })
    }

    const deletedList = await deleteGroupMovieList(
      groupId,
      listId,
      userId
    )

    if (deletedList === null) {
      return res.status(403).json({
        error: 'Listaa ei voitu poistaa. Tarkista ylläpitäjän oikeudet.'
      })
    }

    return res.status(200).json({
      message: 'Elokuvalista poistettu onnistuneesti.'
    })

  } catch (error) {

    next(error)
  }
}

export { rateGroupMovieListItemController, commentGroupMovieListItemController, createGroupMovieListController, getGroupMovieListsController, getGroupMovieListItemsController, addGroupMovieListItemController, removeGroupMovieListItemController, deleteGroupMovieListController }
