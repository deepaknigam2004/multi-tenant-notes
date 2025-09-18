import { connect } from '../../../../lib/db'
import Tenant from '../../../../lib/models/Tenant'
import User from '../../../../lib/models/User'
import bcrypt from 'bcryptjs'
import { getUserFromReq, setCors } from '../../../../lib/middleware'

export default async function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  await connect()
  const { user } = await getUserFromReq(req) || {}
  if (!user) return res.status(401).json({ message: 'Unauthorized' })
  const { slug } = req.query
  const tenant = await Tenant.findOne({ slug })
  if (!tenant) return res.status(404).json({ message: 'Tenant not found' })
  if (String(user.tenant) !== String(tenant._id)) return res.status(403).json({ message: 'Forbidden' })
  if (user.role !== 'Admin') return res.status(403).json({ message: 'Admins only' })
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' })
  const { email, role } = req.body
  if (!email) return res.status(400).json({ message: 'Missing email' })
  const existing = await User.findOne({ email })
  if (existing) return res.status(400).json({ message: 'User already exists' })
  const pw = await bcrypt.hash('password', 10)
  const newUser = new User({ email, password: pw, role: role === 'Admin' ? 'Admin' : 'Member', tenant: tenant._id })
  await newUser.save()
  res.status(201).json({ message: 'User invited', user: { email: newUser.email, role: newUser.role } })
}
