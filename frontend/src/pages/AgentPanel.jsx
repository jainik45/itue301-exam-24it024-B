const QUEUE = [
  { trackingId: 'SP1002', destinationCity: 'Galle', status: 'in-transit' },
  { trackingId: 'SP1003', destinationCity: 'Jaffna', status: 'out-for-delivery' },
  { trackingId: 'SP1006', destinationCity: 'Colombo', status: 'booked' },
]

export default function AgentPanel() {
  return (
    <section className="panel">
      <p className="eyebrow">Agent only</p>
      <h1>Agent panel</h1>
      <p className="lede">
        Dispatch queue for depot agents. A non-agent user who opens this address is sent back to my parcels.
      </p>

      <table className="queue">
        <thead>
          <tr>
            <th>Tracking ID</th>
            <th>Destination</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {QUEUE.map((item) => (
            <tr key={item.trackingId}>
              <td>{item.trackingId}</td>
              <td>{item.destinationCity}</td>
              <td>{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
