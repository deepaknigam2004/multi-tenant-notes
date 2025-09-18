import { connect } from '../../../lib/db'
import User from '../../../lib/models/User'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Tenant from '../../../lib/models/Tenant'

const JWT_SECRET = process.env.JWT_SECRET || 'testsecret'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' })
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Missing credentials' })
  await connect()
  const user = await User.findOne({ email }).populate('tenant')
  if (!user) return res.status(401).json({ message: 'Invalid credentials' })
  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' })
  const token = jwt.sign({ userId: user._id, tenantId: user.tenant._id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
  res.status(200).json({ token, user: { email: user.email, role: user.role }, tenant: { slug: user.tenant.slug, plan: user.tenant.plan } })
}
