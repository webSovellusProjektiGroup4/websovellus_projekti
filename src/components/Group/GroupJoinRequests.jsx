import { useEffect, useState } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import apiErrorMessage from '../../utils/apiErrorMessage.js'


function GroupJoinRequests({ groupId, onMemberAdded  }) {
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
    },[groupId])

    const decideJoinRequest = async (status, requestId)=>{
        try{
             await axios.post(`/api/groups/${groupId}/join-requests/${requestId}/${status}`)
            setRequests((previous) => previous.filter((request) => request.id !== requestId))
            if(status === "approve"){

                onMemberAdded ()
            }
        } catch (error) {
            setError(apiErrorMessage(error, t('joinRequests.decideFailed')))
        }

    }


  return (
    <section>
      <h2>{t('joinRequests.title', { count: requests.length })}</h2>

      {error && <p role="alert">{error}</p>}

      {requests.length === 0 ? (
        <p>{t('joinRequests.none')}</p>
      ) : (
        <ul>
          {requests.map((request) => (
            <li key={request.id}>
              {request.username}
              {' – '}
              {new Date(request.created_at).toLocaleString(i18n.resolvedLanguage, { dateStyle: 'short', timeStyle: 'short' })}
              {' '}
              <button type="button" onClick={() => decideJoinRequest('approve', request.id)}>
                {t('joinRequests.approve')}
              </button>
              <button type="button" onClick={() => decideJoinRequest('reject', request.id)}>
                {t('joinRequests.reject')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default GroupJoinRequests
