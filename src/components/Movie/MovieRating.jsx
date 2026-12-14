import { useState, useEffect } from 'react'
import axios from 'axios'
import './MovieRating.css'
import { useAuth } from '../../providers/AuthProvider.jsx'
import StarRating from '../Reusables/StarRating.jsx'
import { useTranslation } from 'react-i18next'

function MovieRating({ movieId }) {
  const { user, logout } = useAuth()
  const { t } = useTranslation()
  const [average, setAverage] = useState(null)
  const [count, setCount] = useState(0)
  const [myRating, setMyRating] = useState(null)

  const load = async () => {
    const res = await axios.get(`/api/movies/${movieId}/reviews`)
    setAverage(res.data.average)
    setCount(res.data.count)
    setMyRating(res.data.myRating)
  }

  useEffect(() => {
    load()
  }, [movieId, user])

  const rate = async (n) => {
    await axios.post(`/api/movies/${movieId}/reviews`, { rating: n })
    load()
  }

  return (
    <div>
      {user && (
        <div className="rating-buttons">
          <StarRating value={myRating} onChange={rate} />
        </div>
      )}
      <p>{count > 0 ? <>
        {t('movie.average')} <StarRating value={Number(average)} readOnly size="small" />
                      </> : t('movie.noReviews')}
      </p>
    </div>
  )
}

export default MovieRating
