
import { Router } from 'express'
import {
  createMovieListController,
  getUserMovieListsController,
  addMovieToListController,
  getMoviesFromListController,
  updateMovieListController,
  deleteMovieListController,
  removeMovieFromListController,
  getSharedMovieListController
} from '../controllers/MovieListController.js'

import requireAuth from '../middleware/requireAuth.js'

const router = Router()

// Jaetun listan katselu ilman kirjautumista
router.get('/shared/:listId', getSharedMovieListController)

router.post('/', requireAuth, createMovieListController)
router.get('/', requireAuth, getUserMovieListsController)

router.post('/:listId/movies', requireAuth, addMovieToListController)
router.get('/:listId/movies', requireAuth, getMoviesFromListController)

router.put('/:listId', requireAuth, updateMovieListController)
router.delete('/:listId', requireAuth, deleteMovieListController)

router.delete(
  '/:listId/movies/:tmdbId',
  requireAuth,
  removeMovieFromListController
)

export default router
