import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../api'
import { useAuth } from '../context/AuthContext'

const CITIES = ['Colombo', 'Kandy', 'Galle', 'Jaffna', 'Negombo', 'Matara']

export default function BookParcelPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [hubs, setHubs] = useState([])
  const [hubsLoading, setHubsLoading] = useState(true)
  const [hubsError, setHubsError] = useState('')
  const [originHub, setOriginHub] = useState('')
  const [destinationCity, setDestinationCity] = useState('Kandy')
  const [weightKg, setWeightKg] = useState('1')
  const [serviceType, setServiceType] = useState('standard')
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [bookedTrackingId, setBookedTrackingId] = useState('')

  const weight = Number(weightKg) || 0
  const estimatedCharge = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))

  useEffect(() => {
    let ignore = false

    async function loadHubs() {
      setHubsLoading(true)
      setHubsError('')
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        if (!response.ok) {
          throw new Error('Failed to load hubs')
        }
        const data = await response.json()
        const rawList = Array.isArray(data) ? data : data.hubs || []

        if (!ignore) {
          setHubs(rawList)
          if (rawList.length > 0) {
            const defaultHub = rawList.find((h) => h.isOperational !== false) || rawList[0]
            setOriginHub((current) => current || defaultHub._id || defaultHub.name)
          }
        }
      } catch {
        if (!ignore) {
          setHubsError('Unable to load hubs from the server.')
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false)
        }
      }
    }

    loadHubs()
    return () => {
      ignore = true
    }
  }, [token, logout, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setBookingError('')
    setBookedTrackingId('')

    if (!originHub || !destinationCity || weight <= 0) {
      setBookingError('Choose an origin hub, a destination city, and a weight greater than 0.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: originHub,
          destinationCity,
          weightKg: weight,
          serviceType,
        }),
      })

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setBookingError(data.message || data.error || 'Unable to book parcel. Please try again.')
        return
      }

      const trackingId = data.trackingId || data.parcel?.trackingId || ''
      setBookedTrackingId(trackingId)
    } catch {
      setBookingError('Unable to reach the server to create booking.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="panel">
      <p className="eyebrow">New shipment</p>
      <h1>Book a parcel</h1>
      <p className="lede">
        Base fee Rs. 50 plus Rs. 20 per kg. Express multiplies the total by 1.5. The estimate is calculated while the page renders.
      </p>

      <form className="form booking-form" onSubmit={handleSubmit}>
        <label htmlFor="origin-hub">
          Origin hub
          <select
            id="origin-hub"
            value={originHub}
            onChange={(event) => setOriginHub(event.target.value)}
            disabled={hubsLoading || hubs.length === 0}
          >
            {hubsLoading && <option value="">Loading hubs…</option>}
            {!hubsLoading && hubs.length === 0 && <option value="">No hubs available</option>}
            {hubs.map((hub) => {
              const id = hub._id || hub.name || hub
              const label =
                typeof hub === 'string'
                  ? hub
                  : `${hub.name} (${hub.city})${hub.isOperational === false ? ' - Non-operational' : ''}`
              return (
                <option key={id} value={id}>
                  {label}
                </option>
              )
            })}
          </select>
        </label>

        {hubsError && <p className="form-error">{hubsError}</p>}

        <label htmlFor="destination-city">
          Destination city
          <select
            id="destination-city"
            value={destinationCity}
            onChange={(event) => setDestinationCity(event.target.value)}
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="weight-kg">
          Weight (kg)
          <input
            id="weight-kg"
            type="number"
            min="0.1"
            step="0.1"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
          />
        </label>

        <fieldset>
          <legend>Service type</legend>
          <label className="choice">
            <input
              type="radio"
              name="serviceType"
              value="standard"
              checked={serviceType === 'standard'}
              onChange={(event) => setServiceType(event.target.value)}
            />
            Standard
          </label>
          <label className="choice">
            <input
              type="radio"
              name="serviceType"
              value="express"
              checked={serviceType === 'express'}
              onChange={(event) => setServiceType(event.target.value)}
            />
            Express
          </label>
        </fieldset>

        <p className="estimate">
          Estimated charge <strong>Rs. {estimatedCharge}</strong>
        </p>

        {bookingError && <p className="form-error">{bookingError}</p>}

        <button type="submit" disabled={submitting || hubsLoading}>
          {submitting ? 'Booking…' : 'Book parcel'}
        </button>
      </form>

      {bookedTrackingId && (
        <p className="notice">
          Parcel booked successfully. Tracking ID: <strong>{bookedTrackingId}</strong>
        </p>
      )}
    </section>
  )
}
