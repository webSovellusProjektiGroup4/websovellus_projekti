import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'

import GroupInfo from '../../components/Group/GroupInfo.jsx'
import GroupManagement from '../../components/Group/GroupManagement.jsx'
import GroupChat from '../../components/Group/GroupChat/GroupChat.jsx'
import GroupMovieLists from '../../components/Group/GroupMovieLists.jsx'
import GroupSharedMovies from '../../components/Group/GroupChatSharedMovies.jsx'

import { useAuth } from '../../providers/AuthProvider.jsx'

import { Alert, Button, Container, Paper, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import './GroupDetailPage.css'

function GroupDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { t, i18n } = useTranslation()
  const [group, setGroup] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [groupManagementOpen, setGroupManagementOpen] = useState(false)
  const [movies, setMovies] = useState([])
  const [moviesError, setMoviesError] = useState('')
  const [chatScrollRequest, setChatScrollRequest] = useState(null)

  useEffect(() => {
    fetchGroup(true)
  }, [id])

  // Jaetut elokuvat haetaan uudelleen myös kielen vaihtuessa, jotta nimet tulevat oikealla kielellä
  useEffect(() => {
    fetchSharedMovies()
  }, [id, i18n.resolvedLanguage])

  async function fetchGroup(showLoading = false) {
    if (showLoading) {
      setLoading(true)
      setError('')
      setGroup(null)
    }

    try {
      const response = await axios.get(`/api/groups/${id}`)
      setGroup(response.data.group)
      setError('')
    } catch (requestError) {
      if (requestError.response?.status === 404) {
        setError(t('groupDetail.notFound'))
      } else {
        setError(t('groupDetail.fetchFailed'))
      }
    } finally {
      setLoading(false)
    }
  }

  async function fetchSharedMovies() {
    try {
      const response = await axios.get(`/api/groups/${id}/sharedMovies`)
      console.log(response.data.groupSharedMovies)
      setMovies(response.data.groupSharedMovies)
      setMoviesError('')
    } catch {
      setMoviesError(t('groupDetail.sharedMoviesFailed'))
    }
  }

  async function removeMember(memberId) {
    try {
      await axios.delete(`/api/groups/${id}/members/${memberId}`)
      fetchGroup()
    } catch (requestError) {
      if (requestError.response?.status === 400) {
        setError(t('groupDetail.needAdmin'))
      } else {
        setError(t('groupDetail.removeMemberFailed'))
      }
    }
  }

  async function leaveGroup() {
    try {
      await axios.delete(`/api/groups/${id}/members/${user.id}`)
      navigate('/groups')
    } catch (requestError) {
      if (requestError.response?.status === 400) {
        setError(t('groupDetail.needAdmin'))
      } else {
        setError(t('groupDetail.leaveFailed'))
      }
    }
  }

  let pageContent

  if (loading) {
    pageContent = <Typography role="status">{t('groupDetail.loading')}</Typography>
  } else if (error !== '') {
    pageContent = (
      <Alert severity="error" role="alert">
        {error}
      </Alert>
    )
  } else if (group === null) {
    pageContent = <Typography>{t('groupDetail.noData')}</Typography>
  } else {
    pageContent = (
      <>
        <GroupInfo
          group={group}
          onManage={() => setGroupManagementOpen(true)}
          onLeave={leaveGroup}
        />

        <Paper className="group-chat">
          <Typography className="group-chat-title" variant="h5" component="h2">
            {t('groupDetail.chat')}
          </Typography>

          <GroupChat
            groupId={group.id}
            onMoviesChanged={fetchSharedMovies}
            scrollRequest={chatScrollRequest}
          />
        </Paper>
        <Paper className="group-chat-shared-movies">
          <Typography className="group-chat-shared-movies-title" variant="h5" component="h2">
            {t('groupDetail.sharedMovies')}
          </Typography>
          {moviesError && <Alert severity="error">{moviesError}</Alert>}

          <GroupSharedMovies
            taggedMovies={movies}
            onSelect={(postId) => setChatScrollRequest({ postId, nonce: Date.now() })}
          />
        </Paper>

        <GroupMovieLists groupId={group.id} role={group.role} />

        <GroupManagement
          group={group}
          open={groupManagementOpen}
          onClose={() => setGroupManagementOpen(false)}
          onMemberAdded={fetchGroup}
          currentUserId={user?.id}
          onRemove={removeMember}
        />
      </>
    )
  }

  return (
    <Container component="main" className="group-page" maxWidth={false}>
      <div className="group-page-layout">
        {pageContent}

        <div className="group-back-container">
          <Button type="button" variant="contained" onClick={() => navigate('/groups')}>
            {t('groupDetail.backToGroups')}
          </Button>
        </div>
      </div>
    </Container>
  )
}

export default GroupDetailPage
