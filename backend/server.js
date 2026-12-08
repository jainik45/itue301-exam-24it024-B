require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const { seedHubs } = require('./controllers/hubController')
const { registerNotificationListeners } = require('./listeners/notificationListener')
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler')
const requestLogger = require('./middleware/requestLogger')
const authRoutes = require('./routes/authRoutes')
const hubRoutes = require('./routes/hubRoutes')
const parcelRoutes = require('./routes/parcelRoutes')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use(requestLogger)

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

async function startServer() {
  const mongoUri = process.env.MONGO_URI || ''
  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    console.error('MONGO_URI is missing or still uses placeholder credentials in backend/.env')
    process.exit(1)
  }

  try {
    await mongoose.connect(mongoUri, { dbName: 'swiftparcel' })
    console.log('Connected to MongoDB Atlas (database: swiftparcel)')
    await seedHubs()
    console.log('Hub seed check complete')
    registerNotificationListeners()
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  }
}

startServer()
