const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const Customer = require('../models/Customer')

function signToken(customer) {
  return jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  })
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' })
    }

    const normalizedEmail = email.toLowerCase().trim()
    const existing = await Customer.findOne({ email: normalizedEmail })
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    // Always assign customer role on registration regardless of client input
    const customer = await Customer.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'customer',
    })

    const token = signToken(customer)
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    })
  } catch (err) {
    return next(err)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const normalizedEmail = email.toLowerCase().trim()
    const customer = await Customer.findOne({ email: normalizedEmail }).select('+password')
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const match = await bcrypt.compare(password, customer.password)
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const token = signToken(customer)
    return res.status(200).json({
      success: true,
      token,
      user: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    })
  } catch (err) {
    return next(err)
  }
}

module.exports = { register, login }
