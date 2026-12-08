const NodeCache = require('node-cache')
const Hub = require('../models/Hub')

const HUBS_CACHE_KEY = 'hubs:all'
const hubCache = new NodeCache({ stdTTL: 60 })

const SEED_HUBS = [
  { name: 'Colombo Central Hub', city: 'Colombo', pincode: '100001', isOperational: true },
  { name: 'Kandy Regional Hub', city: 'Kandy', pincode: '200002', isOperational: true },
  { name: 'Galle South Hub', city: 'Galle', pincode: '800003', isOperational: false },
]

async function seedHubs() {
  for (const hub of SEED_HUBS) {
    await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true })
  }
}

async function getHubs(req, res, next) {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY)
    if (cachedHubs) {
      res.set('X-Cache', 'HIT')
      return res.status(200).json({ success: true, hubs: cachedHubs })
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean()
    hubCache.set(HUBS_CACHE_KEY, hubs)
    res.set('X-Cache', 'MISS')
    return res.status(200).json({ success: true, hubs })
  } catch (err) {
    return next(err)
  }
}

async function updateHub(req, res, next) {
  try {
    const { name, city, pincode, isOperational } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (city !== undefined) updates.city = city
    if (pincode !== undefined) updates.pincode = pincode
    if (isOperational !== undefined) updates.isOperational = isOperational

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })

    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' })
    }

    hubCache.del(HUBS_CACHE_KEY)
    return res.status(200).json({ success: true, hub })
  } catch (err) {
    return next(err)
  }
}

module.exports = { seedHubs, getHubs, updateHub }
