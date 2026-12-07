import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Paper, Stack, TextField, Typography, Box, Collapse } from '@mui/material'
import StarRating from '../../Reusables/StarRating.jsx'
import { useEffect, useState } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'

// Yksi listalle tallennettu elokuva, sen ryhmäarviot ja oma tähditys.
function GroupMovieItem({ item, role, onRemove, onRate, actionLoading, onComment }) {
  const navigate = useNavigate()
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

  return (
    <Paper
      variant="outlined"
      sx={{ p: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
      onClick={openDetails}
      role="link"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          openDetails()
        }
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        {item.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w185${item.poster_path}`}
            alt={item.title}
            style={{ width: 65, borderRadius: 5 }}
          />
        )}
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontWeight="bold">{item.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {item.release_date?.slice(0, 4)}
          </Typography>

          {Number(item.rating_count ?? 0) > 0 ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <StarRating value={Number(item.average_rating)} readOnly size="small" />
              <Typography variant="body2">({item.rating_count})</Typography>
            </Stack>
          ) : (
            <Typography variant="body2">Ei arvioita</Typography>
          )}

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="body2">Oma arvio:</Typography>
            <span onClick={(event) => event.stopPropagation()}>
              <StarRating
                value={item.my_rating}
                onChange={(value) => onRate(item.id, value)}
                size="small"
              />
              <TextField value={comment} onChange={(event) => setComment(event.target.value)} ></TextField>
              <Button disabled={!item.my_rating || actionLoading} onClick={() => onComment(item.id, comment)}>Tallenna</Button>
            </span>
            {item.comments?.length > 0 && (
              <Box onClick={(event) => event.stopPropagation()} sx={{ width: '100%' }}>
                <Button
                  size="small"
                  onClick={() => setShowComments((open) => !open)}
                  endIcon={showComments ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  aria-expanded={showComments}
                >
                  {showComments ? 'Piilota arviot' : `Näytä arviot (${item.comments.length})`}
                </Button>

                <Collapse in={showComments} unmountOnExit>
                  <Stack spacing={1} sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
                    {/* Kuplat kuten chatissa: oma oikealla primary-värillä. */}
                    {item.comments.map((c) => (
                      <Box
                        key={c.username}
                        sx={{ display: 'flex', justifyContent: c.is_mine ? 'flex-end' : 'flex-start' }}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            px: 2,
                            py: 1,
                            maxWidth: '80%',
                            bgcolor: c.is_mine ? 'primary.main' : 'action.selected',
                            color: c.is_mine ? 'primary.contrastText' : 'text.primary',
                            '& .MuiRating-root .MuiRating-iconFilled': c.is_mine ? { color: 'inherit' } : {}
                          }}
                        >
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Typography variant="subtitle2" fontWeight={700}>{c.username}</Typography>
                            <StarRating value={c.rating} readOnly size="small" />
                          </Stack>
                          {c.comment && (
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                              {c.comment}
                            </Typography>
                          )}
                          <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', opacity: 0.7 }}>
                            {new Date(c.updated_at).toLocaleString('fi-FI', { dateStyle: 'short', timeStyle: 'short' })}
                          </Typography>
                        </Paper>
                      </Box>
                    ))}
                  </Stack>
                </Collapse>
              </Box>
            )}

          </Stack>
        </Stack>

        {role === 'admin' && (
          <Button
            color="error"
            variant="outlined"
            size="small"
            disabled={actionLoading}
            onClick={(event) => {
              event.stopPropagation()
              onRemove(item.id)
            }}
          >
            Poista
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

export default GroupMovieItem
