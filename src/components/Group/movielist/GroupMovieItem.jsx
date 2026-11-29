import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Paper, Stack, Typography } from '@mui/material'
import StarRating from '../../Reusables/StarRating.jsx'

// Yksi listalle tallennettu elokuva, sen ryhmäarviot ja oma tähditys.
function GroupMovieItem({ item, role, onRemove, onRate, actionLoading }) {
  const navigate = useNavigate()
  const location = useLocation()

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
      <Stack direction="row" spacing={2} alignItems="center">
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
            <Stack direction="row" spacing={1} alignItems="center">
              <StarRating value={Number(item.average_rating)} readOnly size="small" />
              <Typography variant="body2">({item.rating_count})</Typography>
            </Stack>
          ) : (
            <Typography variant="body2">Ei arvioita</Typography>
          )}

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="body2">Oma arvio:</Typography>
            <span onClick={(event) => event.stopPropagation()}>
              <StarRating
                value={item.my_rating}
                onChange={(value) => onRate(item.id, value)}
                size="small"
              />
            </span>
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
