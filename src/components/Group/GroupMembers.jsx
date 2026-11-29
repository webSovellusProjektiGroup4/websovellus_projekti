
import { Button, List, ListItem, Paper, Typography } from '@mui/material'

function GroupMembers({ members, currentUserId, isAdmin, onRemove, onLeave }) {
  return (
    <Paper className="members-list">
      <Typography variant="h6" component="h2">
        Jäsenet
      </Typography>

      <List>
        {/* Jokaisesta jäsenestä muodostetaan yksi listan rivi. */}
        {members.map((member) => (
          <ListItem key={member.id ?? member.username}>

            <Typography>
              {member.username} ({member.role},{' '}
              {new Date(member.joined_at).toLocaleString('fi-FI', { //suomen kielellä suomen alueella.

                dateStyle: 'short',
                timeStyle: 'short'

              })}
              )
            </Typography>

            {/* Ylläpitäjä voi poistaa muita jäseniä. */}
            {isAdmin && member.id !== currentUserId && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => onRemove(member.id)}
              >
                Poista jäsen
              </Button>
            )}

            {/* Jokainen jäsen voi poistua ryhmästä omalta riviltään. */}
            {member.id === currentUserId && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => onLeave()}
              >
                Poistu ryhmästä
              </Button>
            )}
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}

export default GroupMembers
