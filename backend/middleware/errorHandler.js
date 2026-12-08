function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

function errorHandler(err, req, res, _next) {
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource ID format' })
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((item) => item.message)
    return res.status(400).json({
      success: false,
      message: messages.length > 0 ? messages.join(', ') : err.message,
    })
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {})
    const fieldText = fields.length > 0 ? fields.join(', ') : 'field'
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldText}`,
    })
  }

  const statusCode = err.statusCode || 500
  const message = statusCode === 500 ? 'Internal server error' : err.message

  return res.status(statusCode).json({
    success: false,
    message,
  })
}

module.exports = { notFoundHandler, errorHandler }
