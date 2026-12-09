import { Router } from 'express'

import { 
    getPopularMovies, 
    getMovieById, 
    getSearchMovies, 
    getGenreMovies,
    getSearchPeople,
    getPersonMovies
    }from '../controllers/MovieController.js'
    
import { getReviews, createReview } from '../controllers/ReviewController.js'
import requireAuth from '../middleware/requireAuth.js'
import optionalAuth from '../middleware/optionalAuth.js'

const router = Router()

router.get('/popular', getPopularMovies)
router.get('/search', getSearchMovies)
router.get('/genre/:genreId', getGenreMovies)
router.get('/people/search', getSearchPeople)
router.get('/people/:id/movies', getPersonMovies)
router.get('/:id/reviews', optionalAuth, getReviews)
router.post('/:id/reviews', requireAuth, createReview)
router.get('/:id', getMovieById)

export default router