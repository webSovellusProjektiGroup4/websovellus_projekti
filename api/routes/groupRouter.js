import { Router } from 'express'

import {
  createGroupController,
  getGroupController,
  getGroupsController,
  createGroupInvitationController,
  createMemberWithGroupInvitationLinkController,
  searchPublicGroupsController,
  joinPublicGroupController,
  getJoinRequestsController,
  approveJoinRequestController,
  rejectJoinRequestController,
  removeGroupMemberController,
  getGroupSharedMoviesController
} from '../controllers/GroupController.js'

import requireAuth from '../middleware/requireAuth.js'
import optionalAuth from '../middleware/optionalAuth.js'

import {
  rateGroupMovieListItemController,
  commentGroupMovieListItemController,
  createGroupMovieListController,
  getGroupMovieListsController,
  getGroupMovieListItemsController,
  addGroupMovieListItemController,
  removeGroupMovieListItemController,
  deleteGroupMovieListController
} from '../controllers/GroupMovieListController.js'

const router = Router()

router.get('/', requireAuth, getGroupsController)
router.get('/public', optionalAuth, searchPublicGroupsController)
router.get('/:id', requireAuth, getGroupController)
router.get('/:id/sharedMovies', requireAuth, getGroupSharedMoviesController)
router.post('/', requireAuth, createGroupController)
router.post('/:id/join', requireAuth, joinPublicGroupController)

router.post('/createGroupInvitation', requireAuth, createGroupInvitationController)
router.post(
  '/createMemberWithInvitation',
  requireAuth,
  createMemberWithGroupInvitationLinkController
)

router.get('/:id/join-requests', requireAuth, getJoinRequestsController)
router.post('/:id/join-requests/:requestId/approve', requireAuth, approveJoinRequestController)
router.post('/:id/join-requests/:requestId/reject', requireAuth, rejectJoinRequestController)
router.delete('/:id/members/:userId', requireAuth, removeGroupMemberController)

router.get('/:groupId/lists', requireAuth, getGroupMovieListsController)
router.post('/:groupId/lists', requireAuth, createGroupMovieListController)
router.delete('/:groupId/lists/:listId', requireAuth, deleteGroupMovieListController)

router.get('/:groupId/lists/:listId/items', requireAuth, getGroupMovieListItemsController)
router.post('/:groupId/lists/:listId/items', requireAuth, addGroupMovieListItemController)
router.delete(
  '/:groupId/lists/:listId/items/:itemId',
  requireAuth,
  removeGroupMovieListItemController
)
router.put(
  '/:groupId/lists/:listId/items/:itemId/rating',
  requireAuth,
  rateGroupMovieListItemController
)
router.put(
  '/:groupId/lists/:listId/items/:itemId/comment',
  requireAuth,
  commentGroupMovieListItemController
)

export default router
