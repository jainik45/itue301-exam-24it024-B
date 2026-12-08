import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../api'
import ParcelCard from '../components/ParcelCard'
import { useAuth } from '../context/AuthContext'

const STATUS_FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

export default function MyParcelsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    let ignore = false

    async function loadParcels() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        if (!response.ok) {
          throw new Error('Request failed')
        }

        const data = await response.json()
        const list = Array.isArray(data) ? data : data.parcels || []
        if (!ignore) {
          setParcels(list)
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your parcels. Please try again.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadParcels()
    return () => {
      ignore = true
    }
  }, [token, logout, navigate])

  async function handleCancel(trackingId) {
    const target = parcels.find((parcel) => parcel.trackingId === trackingId)
    const parcelId = target?._id || target?.id
    if (!parcelId) {
      setError('Unable to cancel this parcel: missing parcel ID.')
      return
    }

    setError('')
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error('Cancel failed')
      }

      setParcels((current) =>
        current.map((parcel) =>
          parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel,
        ),
      )
    } catch {
      setError('Unable to cancel parcel. Please try again.')
    }
  }

  const filteredParcels =
    statusFilter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === statusFilter)

  return (
    <section>
      <p className="eyebrow">Tracking</p>
      <h1>My parcels</h1>
      <p className="lede">
        View your booked parcels and filter by status. You can cancel a parcel only while it is booked.
      </p>

      <div className="filter-row" role="group" aria-label="Filter parcels by status">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={statusFilter === status ? 'filter-button active' : 'filter-button'}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading && <p className="notice">Loading parcels…</p>}
      {!loading && error && <p className="form-error">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p className="notice">No parcels match this filter.</p>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="card-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard key={parcel._id || parcel.trackingId} {...parcel} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </section>
  )
}
