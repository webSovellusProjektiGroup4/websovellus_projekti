
import { List, ListItem, Paper, Typography } from '@mui/material'

function GroupMembers({ members }) {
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
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}

export default GroupMembers
