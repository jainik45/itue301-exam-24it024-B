function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity is required' })
  }

  const weight = Number(weightKg)
  if (weightKg === undefined || weightKg === '' || !Number.isFinite(weight)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a valid number' })
  }

  if (serviceType !== undefined && serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' })
  }

  next()
}

module.exports = validateParcel
