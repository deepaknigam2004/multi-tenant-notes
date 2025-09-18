const jwt = require('jsonwebtoken')
const { connect } = require('./db')
const User = require('./models/User')
const Tenant = require('./models/Tenant')

const JWT_SECRET = process.env.JWT_SECRET || 'testsecret'

async function getUserFromReq(req) {
  const auth = req.headers.authorization || ''
  const m = auth.match(/^Bearer (.+)$/)
  if (!m) return null
  try {
    const payload = jwt.verify(m[1], JWT_SECRET)
    await connect()
    const user = await User.findById(payload.userId).populate('tenant')
    if (!user) return null
    return { user, tokenPayload: payload }
  } catch (err) {
    return null
  }
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

module.exports = { getUserFromReq, setCors, JWT_SECRET }
