import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Alert,
  Button,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography
} from '@mui/material'

function GroupJoinRequests({ groupId, onMemberAdded }) {
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function getRequests() {
      try {
        const response = await axios.get(`/api/groups/${groupId}/join-requests`)
        setRequests(response.data.requests)
      } catch (requestError) {
        setError(requestError.response?.data?.error ?? 'Virhe pyyntöjä hakiessa')
      }
    }

    getRequests()
  }, [groupId])

  const decideJoinRequest = async (status, requestId) => {
    try {
      await axios.post(`/api/groups/${groupId}/join-requests/${requestId}/${status}`)
      setRequests((previous) => previous.filter((request) => request.id !== requestId))

      if (status === 'approve') {
        onMemberAdded()
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? 'Virhe hyväksyessä tai hylätessä pyyntöä')
    }
  }

  return (
    <Stack component="section" className="management-section">
      <Typography variant="subtitle1" component="h3" className="management-section-title">
        Liittymispyynnöt ({requests.length})
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {requests.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Ei avoimia liittymispyyntöjä.
        </Typography>
      ) : (
        <List disablePadding>
          {requests.map((request) => (
            <ListItem key={request.id} divider className="management-list-item">
              <ListItemText
                primary={request.username}
                secondary={`Pyydetty ${new Date(request.created_at).toLocaleString('fi-FI', {
                  dateStyle: 'short',
                  timeStyle: 'short'
                })}`}
              />

              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => decideJoinRequest('approve', request.id)}
                >
                  Hyväksy
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={() => decideJoinRequest('reject', request.id)}
                >
                  Hylkää
                </Button>
              </Stack>
            </ListItem>
          ))}
        </List>
      )}
    </Stack>
  )
}

export default GroupJoinRequests
