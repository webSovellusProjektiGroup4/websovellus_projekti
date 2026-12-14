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
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../utils/apiErrorMessage.js'

function GroupJoinRequests({ groupId, onMemberAdded }) {
  const { t, i18n } = useTranslation()
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function getRequests() {
      try {
        const response = await axios.get(`/api/groups/${groupId}/join-requests`)
        setRequests(response.data.requests)
      } catch (requestError) {
        setError(apiErrorMessage(requestError, t('joinRequests.fetchFailed')))
      }
    }

    getRequests()
  }, [groupId, t])

  const decideJoinRequest = async (status, requestId) => {
    try {
      await axios.post(`/api/groups/${groupId}/join-requests/${requestId}/${status}`)
      setRequests((previous) => previous.filter((request) => request.id !== requestId))

      if (status === 'approve') {
        onMemberAdded()
      }
    } catch (requestError) {
      setError(apiErrorMessage(requestError, t('joinRequests.decideFailed')))
    }
  }

  return (
    <Stack component="section" className="management-section">
      <Typography variant="subtitle1" component="h3" className="management-section-title">
        {t('joinRequests.title', { count: requests.length })}
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {requests.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('joinRequests.none')}
        </Typography>
      ) : (
        <List disablePadding>
          {requests.map((request) => (
            <ListItem key={request.id} divider className="management-list-item">
              <ListItemText
                primary={request.username}
                secondary={t('joinRequests.requested', {
                  date: new Date(request.created_at).toLocaleString(i18n.resolvedLanguage, {
                    dateStyle: 'short',
                    timeStyle: 'short'
                  })
                })}
              />

              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => decideJoinRequest('approve', request.id)}
                >
                  {t('joinRequests.approve')}
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={() => decideJoinRequest('reject', request.id)}
                >
                  {t('joinRequests.reject')}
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
