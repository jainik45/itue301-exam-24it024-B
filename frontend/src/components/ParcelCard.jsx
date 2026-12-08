const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const label = STATUS_LABELS[status] || status

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <p className="tracking-id">{trackingId}</p>
          <h3>{destinationCity}</h3>
        </div>
        <span className={`badge badge-${status}`}>{label}</span>
      </div>

      <dl className="parcel-meta">
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{serviceType === 'express' ? 'Express' : 'Standard'}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>Rs. {charge}</dd>
        </div>
      </dl>

      <div className="parcel-actions">
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        {status === 'booked' && (
          <button type="button" onClick={() => onCancel(trackingId)}>
            Cancel
          </button>
        )}
      </div>
    </article>
  )
}
