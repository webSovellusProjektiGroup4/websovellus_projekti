import { useLocation, useNavigate } from 'react-router-dom'
import { Button, IconButton, Paper, Stack, TextField, Tooltip, Typography, Box, Collapse } from '@mui/material'
import StarRating from '../../Reusables/StarRating.jsx'
import { useEffect, useState } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import DeleteIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { useTranslation } from 'react-i18next'

// Yksi listalle tallennettu elokuva, sen ryhmäarviot ja oma tähditys.
function GroupMovieItem({ item, role, onRemove, onRate, actionLoading, onComment }) {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const [comment, setComment] = useState(item.my_comment ?? '')
  const [showComments, setShowComments] = useState(false)

  // Pidetään kenttä tallennetun kommentin tahdissa.
  useEffect(() => {
    setComment(item.my_comment ?? '')
  }, [item.my_comment])

  function openDetails() {
    navigate(`/movies/${item.tmdb_id}`, { state: { background: location } })
  }

  const commentChanged = comment.trim() !== (item.my_comment ?? '')

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
      {/* Vain yläosa avaa elokuvan tiedot, jotta arviointi ei avaa niitä vahingossa. */}
      <Stack direction="row" spacing={{ xs: 1.5, sm: 2 }} sx={{ alignItems: 'flex-start' }}>
        <Stack
          direction="row"
          spacing={{ xs: 1.5, sm: 2 }}
          onClick={openDetails}
          role="link"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              openDetails()
            }
          }}
          sx={{
            flex: 1,
            minWidth: 0,
            cursor: 'pointer',
            borderRadius: 1,
            '&:hover .movie-title': { textDecoration: 'underline' }
          }}
        >
          {item.poster_path && (
            <Box
              component="img"
              src={`https://image.tmdb.org/t/p/w185${item.poster_path}`}
              alt={item.title}
              sx={{ width: { xs: 56, sm: 72 }, borderRadius: 1, flexShrink: 0, alignSelf: 'flex-start' }}
            />
          )}
          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography className="movie-title" fontWeight="bold" sx={{ overflowWrap: 'anywhere' }}>
              {item.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.release_date?.slice(0, 4)}
            </Typography>
            {Number(item.rating_count ?? 0) > 0 ? (
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <StarRating value={Number(item.average_rating)} readOnly size="small" />
                <Typography variant="body2" color="text.secondary">
                  {Number(item.average_rating).toFixed(1)} ({item.rating_count})
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">{t('groupMovie.noRatings')}</Typography>
            )}
          </Stack>
        </Stack>

        {role === 'admin' && (
          <Tooltip title={t('groupMovie.removeTooltip')}>
            <span>
              <IconButton
                color="error"
                size="small"
                aria-label={t('groupMovie.removeAria')}
                disabled={actionLoading}
                onClick={() => onRemove(item.id)}
              >
                <DeleteIcon />
              </IconButton>
            </span>
          </Tooltip>
        )}
      </Stack>

      {/* Oma arvio ja kommentti koko kortin levyisenä. */}
      <Stack spacing={1} sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="body2" fontWeight={600}>{t('groupMovie.myRating')}</Typography>
          <StarRating
            value={item.my_rating}
            onChange={(value) => onRate(item.id, value)}
          />
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'flex-start' } }}>
          <TextField
            size="small"
            fullWidth
            multiline
            maxRows={4}
            placeholder={item.my_rating ? t('groupMovie.commentPlaceholder') : t('groupMovie.rateFirst')}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
          <Button
            variant="contained"
            size="small"
            disabled={!item.my_rating || !commentChanged || actionLoading}
            onClick={() => onComment(item.id, comment)}
            sx={{ flexShrink: 0, minHeight: 40 }}
          >
            {t('common.save')}
          </Button>
        </Stack>
      </Stack>

      {item.comments?.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <Button
            size="small"
            onClick={() => setShowComments((open) => !open)}
            endIcon={showComments ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            aria-expanded={showComments}
          >
            {showComments ? t('groupMovie.hideRatings') : t('groupMovie.showRatings', { count: item.comments.length })}
          </Button>

          <Collapse in={showComments} unmountOnExit>
            <Stack spacing={1} sx={{ mt: 1 }}>
              {/* Kuplat kuten chatissa: oma oikealla primary-värillä. */}
              {item.comments.map((c) => (
                <Box
                  key={c.username}
                  sx={{ display: 'flex', justifyContent: c.is_mine ? 'flex-end' : 'flex-start' }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      px: 1.5,
                      py: 1,
                      maxWidth: { xs: '90%', sm: '75%' },
                      bgcolor: c.is_mine ? 'primary.main' : 'action.selected',
                      color: c.is_mine ? 'primary.contrastText' : 'text.primary',
                      '& .MuiRating-root .MuiRating-iconFilled': c.is_mine ? { color: 'inherit' } : {}
                    }}
                  >
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                      <Typography variant="subtitle2" fontWeight={700}>{c.username}</Typography>
                      <StarRating value={c.rating} readOnly size="small" />
                    </Stack>
                    {c.comment && (
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                        {c.comment}
                      </Typography>
                    )}
                    <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', opacity: 0.7 }}>
                      {new Date(c.updated_at).toLocaleString(i18n.resolvedLanguage, { dateStyle: 'short', timeStyle: 'short' })}
                    </Typography>
                  </Paper>
                </Box>
              ))}
            </Stack>
          </Collapse>
        </Box>
      )}
    </Paper>
  )
}

export default GroupMovieItem
