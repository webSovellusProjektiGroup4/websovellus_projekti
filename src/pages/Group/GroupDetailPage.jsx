
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'

import GroupInfo from '../../components/Group/GroupInfo.jsx'
import GroupMembers from '../../components/Group/GroupMembers.jsx'
import GroupManagement from '../../components/Group/GroupManagement.jsx'
import GroupChat from '../../components/Group/GroupChat/GroupChat.jsx'
import GroupMovieLists from '../../components/Group/GroupMovieLists.jsx'
import { useAuth } from '../../providers/AuthProvider.jsx'

import { Alert, Button, Container, Paper, Typography } from '@mui/material'
import './GroupDetailPage.css'

function GroupDetailPage() {
  // Haetaan ryhmän ID osoitteesta ja otetaan navigointi käyttöön.
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  // Ryhmän tiedot ja käyttöliittymän tilat.
  const [group, setGroup] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [groupManagementOpen, setGroupManagementOpen] = useState(false)

  // Haetaan ryhmän tiedot sivun avautuessa tai ID:n vaihtuessa.
  useEffect(() => {
    fetchGroup(true)
  }, [id])

  // Hakee yhden ryhmän tiedot backendistä.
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
        setError('Ryhmää ei löytynyt tai sinulla ei ole oikeutta nähdä sitä.')
      } else {
        setError('Ryhmän hakeminen epäonnistui.')
      }
    } finally {
      setLoading(false)
    }
  }

   async function removeMember(memberId) {
    try {
      await axios.delete(`/api/groups/${id}/members/${memberId}`)
      fetchGroup()
    } catch (requestError) {
      if (requestError.response?.status === 400) {
        setError('Ryhmässä täytyy olla vähintään yksi ylläpitäjä.')
      } else {
        setError('Jäsenen poistaminen epäonnistui.')
      }
    }
  }

  async function leaveGroup() {
    try {
      await axios.delete(`/api/groups/${id}/members/${user.id}`)
      navigate('/groups')
    } catch (requestError) {
      if (requestError.response?.status === 400) {
        setError('Ryhmässä täytyy olla vähintään yksi ylläpitäjä.')
      } else {
        setError('Ryhmästä poistuminen epäonnistui.')
      }
    }
  }

  // Valitaan, mitä käyttäjälle näytetään.
  let pageContent

  if (loading) {
    pageContent = <Typography role="status">Ladataan ryhmää...</Typography>
  } else if (error !== '') {
    pageContent = <Alert severity="error" role="alert">{error}</Alert>
  } else if (group === null) {
    pageContent = <Typography>Ryhmän tietoja ei löytynyt.</Typography>
  } else {
    // Ryhmän varsinainen sisältö.
    pageContent = (
      <>
        {/* Ryhmän nimi, näkyvyys, rooli ja hallintapainike */}
        <GroupInfo
          group={group}
          onManage={() => setGroupManagementOpen(true)}
        />

        {/* Ryhmän keskustelu */}
        <Paper className="group-chat">
          <Typography
            className="group-chat-title"
            variant="h5"
            component="h2"
          >
            Keskustelu
          </Typography>

          <GroupChat groupId={group.id} />
        </Paper>

        {/* Ryhmän jäsenlista */}
        <GroupMembers
          members={group.members}
          currentUserId={user?.id}
          isAdmin={group.role === 'admin'}
          onRemove={removeMember}
          onLeave={leaveGroup}
/>
        
        {/* Välitetään ryhmän tunniste ja käyttäjän rooli. */}
        <GroupMovieLists
          groupId={group.id}
          role={group.role}
        /> 

        {/* Ryhmän hallintaikkuna */}
        <GroupManagement
          group={group}
          open={groupManagementOpen}
          onClose={() => setGroupManagementOpen(false)}
          onMemberAdded={fetchGroup}
        />
      </>
    )
  }

  // Sivun lopullinen rakenne.
  return (
    <Container
      component="main"
      className="group-page"
      maxWidth={false}
    >
      <div className="group-page-layout">
        {pageContent}

        <div className="group-back-container">
          <Button
            type="button"
            variant="contained"
            onClick={() => navigate('/groups')}
          >
            Palaa ryhmiin
          </Button>
        </div>
      </div>
    </Container>
  )
}

export default GroupDetailPage
