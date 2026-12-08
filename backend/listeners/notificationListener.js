const parcelEvents = require('../events/parcelEvents')

let registered = false

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function handleParcelBooked({ trackingId, destinationCity, email }) {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} | ${trackingId} -> ${destinationCity} (${email})`)
    await delay(2000)
    console.log(`[NOTIFY] done  ${new Date().toISOString()} | SMS simulated for ${trackingId}`)
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`)
  }
}

function registerNotificationListeners() {
  if (registered) return
  registered = true
  parcelEvents.on('parcel-booked', handleParcelBooked)
}

module.exports = { registerNotificationListeners }
