const crypto = require('crypto')
const mongoose = require('mongoose')
const parcelEvents = require('../events/parcelEvents')
const Customer = require('../models/Customer')
const Hub = require('../models/Hub')
const Parcel = require('../models/Parcel')

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
}

function generateTrackingId() {
  return `SP${crypto.randomBytes(4).toString('hex').toUpperCase()}`
}

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body

    if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({ success: false, message: 'Valid originHubId is required' })
    }

    const hub = await Hub.findById(originHubId)
    if (!hub) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist' })
    }

    if (!hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub is not operational' })
    }

    const weight = Number(weightKg)
    // Always compute charge on the server and ignore any client-supplied charge
    const charge = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: weight,
      serviceType,
      charge,
      status: 'booked',
    })

    const customer = await Customer.findById(req.user.id).select('email').lean()
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer?.email || '',
    })

    return res.status(201).json({
      success: true,
      trackingId: parcel.trackingId,
      parcel,
    })
  } catch (err) {
    return next(err)
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')

    return res.status(200).json({ success: true, parcels })
  } catch (err) {
    return next(err)
  }
}

async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id)
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' })
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the parcel owner can cancel this parcel' })
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' })
    }

    parcel.status = 'cancelled'
    await parcel.save()

    return res.status(200).json({ success: true, parcel })
  } catch (err) {
    return next(err)
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { status } = req.body
    const parcel = await Parcel.findById(req.params.id)
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' })
    }

    const expectedNext = NEXT_STATUS[parcel.status]
    if (!expectedNext || status !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${parcel.status} to ${status}`,
      })
    }

    parcel.status = status
    await parcel.save()

    return res.status(200).json({ success: true, parcel })
  } catch (err) {
    return next(err)
  }
}

module.exports = { createParcel, getMyParcels, cancelParcel, updateParcelStatus }
