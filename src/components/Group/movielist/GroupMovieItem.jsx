import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Paper, Stack, TextField, Typography, Box, Collapse } from '@mui/material'
import StarRating from '../../Reusables/StarRating.jsx'
import { useState } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'

// Yksi listalle tallennettu elokuva, sen ryhmäarviot ja oma tähditys.
function GroupMovieItem({ item, role, onRemove, onRate, actionLoading, onComment }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [comment, setComment] = useState(item.my_comment ?? '')
  const [showComments, setShowComments] = useState(false)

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
              <Box onClick={(event) => event.stopPropagation()}>
                <Button
                  size="small"
                  onClick={() => setShowComments((open) => !open)}
                  endIcon={showComments ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  aria-expanded={showComments}
                >
                  {showComments ? 'Piilota arviot' : `Näytä muiden arviot (${item.comments.length})`}
                </Button>

                <Collapse in={showComments} unmountOnExit>
                  <Stack spacing={1} sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
                    {item.comments.map((c) => (
                      <Stack key={c.username} spacing={0.25}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <Typography variant="body2" fontWeight="bold">{c.username}</Typography>
                          <StarRating value={c.rating} readOnly size="small" />
                          <Typography variant="caption" color="text.secondary">
                            {new Date(c.updated_at).toLocaleString('fi-FI', { dateStyle: 'short', timeStyle: 'short' })}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                          {c.comment}
                        </Typography>
                      </Stack>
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
