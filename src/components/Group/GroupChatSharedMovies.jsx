import { Box, List, ListItem, ListItemButton, ListItemText, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'

const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w92'

// Ryhmän chatissa jaetut elokuvat riveinä. Rivin painaminen vierittää chatin jaon kohdalle.
function GroupSharedMovies({ taggedMovies, onSelect }) {
  const { t, i18n } = useTranslation()

  if (taggedMovies.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('groupDetail.noSharedMovies')}
      </Typography>
    )
  }

  return (
    <List disablePadding className="shared-movies-list">
      {taggedMovies.map((share) => {
        const firstComment = share.comments[0]

        return (
          <ListItem key={share.id} disablePadding divider>
            <ListItemButton className="shared-movie-row" onClick={() => onSelect(share.id)}>
              {share.movie?.poster_path ? (
                <img
                  className="shared-movie-poster"
                  src={`${POSTER_BASE_URL}${share.movie.poster_path}`}
                  alt=""
                />
              ) : (
                <Box className="shared-movie-poster shared-movie-poster-empty">🎬</Box>
              )}

              <ListItemText
                primary={share.movie?.title}
                secondary={
                  <>
                    {share.username} ·{' '}
                    {new Date(share.created_at).toLocaleString(i18n.resolvedLanguage, {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })}
                    {firstComment && (
                      <Typography component="span" variant="body2" className="shared-movie-comment">
                        ”{firstComment.content}”
                      </Typography>
                    )}
                  </>
                }
              />
            </ListItemButton>
          </ListItem>
        )
      })}
    </List>
  )
}

export default GroupSharedMovies
