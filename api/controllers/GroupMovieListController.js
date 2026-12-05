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
import { fetchMovieDetails } from '../services/movieService.js'

// Käsittelee uuden ryhmän elokuvalistan luontipyynnön.
const createGroupMovieListController = async (req, res, next) => {
  try {
    // Otetaan ryhmän tunniste URL-osoitteesta.
    const groupId = Number(req.params.groupId)

    // Otetaan kirjautuneen käyttäjän tunniste.
    const userId = req.user.id

    // Tarkistetaan, että listan nimi on tekstiä.
    // trim() poistaa nimen alusta ja lopusta välilyönnit.
    const name = typeof req.body.name === 'string'
      ? req.body.name.trim()
      : ''

    // Ryhmän tunnisteen täytyy olla positiivinen kokonaisluku.
    if (!Number.isSafeInteger(groupId) || groupId < 1) {
      return res.status(400).json({
        error: 'Ryhmän tunniste ei ole kelvollinen.'
      })
    }

    // Listan nimi ei saa olla tyhjä tai yli 100 merkkiä pitkä.
    if (name.length === 0 || name.length > 100) {
      return res.status(400).json({
        error: 'Listan nimen tulee olla 1–100 merkkiä pitkä.'
      })
    }

    // Kutsutaan modelin funktiota, joka tallentaa listan.
    const list = await createGroupMovieList(groupId, userId, name)

    // Jos listaa ei luotu, käyttäjä ei kuulu ryhmään.
    if (list === null) {
      return res.status(403).json({
        error: 'Vain ryhmän jäsen voi luoda listoja.'
      })
    }

    // Lista luotiin onnistuneesti.
    // Lähetetään luodun listan tiedot takaisin frontendille.
    return res.status(201).json({ list })

  } catch (error) {
    // Välitetään odottamattomat virheet Expressin virheenkäsittelijälle.
    next(error)
  }
}

// Käsittelee pyynnön, jolla haetaan ryhmän elokuvalistat.
const getGroupMovieListsController = async (req, res, next) => {
  try {
    // Luetaan ryhmän tunniste URL-osoitteesta.
    const groupId = Number(req.params.groupId)

    // Selvitetään kirjautuneen käyttäjän tunniste.
    const userId = req.user.id

    // Tarkistetaan, että ryhmän tunniste on kelvollinen.
    if (!Number.isSafeInteger(groupId) || groupId < 1) {
      return res.status(400).json({
        error: 'Ryhmän tunniste ei ole kelvollinen.'
      })
    }

    // Kutsutaan modelin funktiota, joka hakee listat tietokannasta.
    const lists = await getGroupMovieLists(groupId, userId)

    // Lähetetään löydetyt listat takaisin frontendille.
    return res.status(200).json({ lists })

  } catch (error) {
    // Välitetään mahdollinen virhe Expressin virheenkäsittelijälle.
    next(error)
  }
}

// Käsittelee pyynnön, jolla haetaan yhden listan elokuvat.
const getGroupMovieListItemsController = async (req, res, next) => {
  try {

    // Luetaan ryhmän ja listan tunnisteet URL-osoitteesta.
    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)

    // Haetaan kirjautuneen käyttäjän tunniste.
    const userId = req.user.id

    // Tarkistetaan, että tunnisteet ovat kelvollisia.
    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1
    ) {
      return res.status(400).json({
        error: 'Ryhmän tai listan tunniste ei ole kelvollinen.'
      })
    }

    // Haetaan listalla olevat elokuvat tietokannasta.
    const items = await getGroupMovieListItems(groupId, listId, userId)

    // Haetaan jokaiselle elokuvalle nimi ja juliste TMDB:stä.
    const movies = await Promise.all(
      items.map(async (item) => {
        try {
          const details = await fetchMovieDetails(item.tmdb_id)

          // Yhdistetään tietokannan ja TMDB:n tiedot.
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
    // Lähetetään elokuvat Reactille.
    return res.status(200).json({ items: movies })

  } catch (error) {

    // Annetaan mahdollinen virhe Expressin käsiteltäväksi.
    next(error)
  }
}

// Käsittelee pyynnön, jolla lisätään elokuva ryhmän listalle.
const addGroupMovieListItemController = async (req, res, next) => {
  try {
    // Otetaan ryhmän ja listan tunnisteet URL-osoitteesta.
    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)

    // Selvitetään kirjautunut käyttäjä.
    const userId = req.user.id

    // Otetaan lisättävän elokuvan tunniste pyynnön rungosta.
    const tmdbId  = Number(req.body.tmdbId)

    // Tarkistetaan tunnisteiden kelvollisuus.
    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(tmdbId) || tmdbId < 1
    ) {
      return res.status(400).json({
        error: 'Ryhmän, listan tai elokuvan tunniste ei ole kelvollinen.'
      })
    }

    // Pyydetään Modelia lisäämään elokuva tietokantaan.
    const item = await addGroupMovieListItem(
      groupId,
      listId,
      userId,
      tmdbId
    )

    // Jos elokuvaa ei lisätty, palautetaan virheilmoitus.
    if (item === null) {
      return res.status(409).json({
        error: 'Elokuvaa ei lisätty. Se voi olla jo listalla tai sinulla ei ole oikeutta lisätä sitä.'
      })
    }

    // Lähetetään onnistuneesti lisätty elokuva Reactille.
    return res.status(201).json({ item })

  } catch (error) {
    next(error)
  }
}

// Käsittelee yrhmälistan elokuvan arvioinnin.
const rateGroupMovieListItemController = async (req, res, next) => {
  try {

    // Haetaan tunnisteet URL-osoitteesta.
    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)
    const itemId = Number(req.params.itemId)
    const rating = Number(req.body.rating)
    // Selvitetään kirjautunut käyttäjä.
    const userId = req.user.id

    // Tarkistetaan, että tunnisteet ovat kelvollisia.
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

    // Pyydetään Modelia arvioimaan elokuva.
    const addedReview = await rateGroupMovieListItem(
      groupId,
      listId,
      itemId,
      userId,
      rating
    )

    // Jos mitään ei lisätty, palautetaan virheilmoitus.
    if (addedReview === null) {
      return res.status(403).json({
        error: 'Elokuvaa ei voitu arvioida.'
      })
    }

    // Ilmoitetaan Reactille onnistuneesta arvioinnista.
    res.status(200).json({
      rating: addedReview.rating,
      comment: addedReview.comment,
      updated_at: addedReview.updated_at
    })

  } catch (error) {
    next(error)
  }
}

// Käsittelee ryhmälistan elokuvan arvion kommentin tallennuksen.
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

// Käsittelee elokuvan poistamisen ryhmän listalta.
const removeGroupMovieListItemController = async (req, res, next) => {
  try {

    // Haetaan tunnisteet URL-osoitteesta.
    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)
    const itemId = Number(req.params.itemId)

    // Selvitetään kirjautunut käyttäjä.
    const userId = req.user.id

    // Tarkistetaan, että tunnisteet ovat kelvollisia.
    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(itemId) || itemId < 1
    ) {
      return res.status(400).json({
        error: 'Virheellinen ryhmän, listan tai elokuvan tunniste.'
      })
    }

    // Pyydetään Modelia poistamaan elokuva.
    const removedItem = await removeGroupMovieListItem(
      groupId,
      listId,
      itemId,
      userId
    )

    // Jos mitään ei poistettu, palautetaan virheilmoitus.
    if (removedItem === null) {
      return res.status(403).json({
        error: 'Elokuvaa ei voitu poistaa. Tarkista ylläpitäjän oikeudet.'
      })
    }

    // Ilmoitetaan Reactille onnistuneesta poistamisesta.
    return res.status(200).json({
      message: 'Elokuva poistettu listalta.'
    })

  } catch (error) {
    next(error)
  }
}

// Käsittelee kokonaisen ryhmän elokuvalistan poistamisen.
const deleteGroupMovieListController = async (req, res, next) => {
  try {

    // Luetaan ryhmän ja listan tunnisteet URL-osoitteesta.
    const groupId = Number(req.params.groupId)
    const listId = Number(req.params.listId)

    // Selvitetään kirjautuneen käyttäjän tunniste.
    const userId = req.user.id

    // Tarkistetaan, että tunnisteet ovat kelvollisia.
    if (
      !Number.isSafeInteger(groupId) || groupId < 1 ||
      !Number.isSafeInteger(listId) || listId < 1
    ) {
      return res.status(400).json({
        error: 'Ryhmän tai listan tunniste ei ole kelvollinen.'
      })
    }

    // Pyydetään Modelia poistamaan lista tietokannasta.
    const deletedList = await deleteGroupMovieList(
      groupId,
      listId,
      userId
    )

    // Jos mitään ei poistettu, palautetaan virheilmoitus.
    if (deletedList === null) {
      return res.status(403).json({
        error: 'Listaa ei voitu poistaa. Tarkista ylläpitäjän oikeudet.'
      })
    }

    // Ilmoitetaan Reactille, että poisto onnistui.
    return res.status(200).json({
      message: 'Elokuvalista poistettu onnistuneesti.'
    })

  } catch (error) {

    // Annetaan mahdollinen virhe Expressin virheenkäsittelijälle.
    next(error)
  }
}

// Sallitaan controllerin käyttäminen reittitiedostossa.
export { rateGroupMovieListItemController, commentGroupMovieListItemController, createGroupMovieListController, getGroupMovieListsController, getGroupMovieListItemsController, addGroupMovieListItemController, removeGroupMovieListItemController, deleteGroupMovieListController }
