import { connect } from '../../../../lib/db'
import Tenant from '../../../../lib/models/Tenant'
import User from '../../../../lib/models/User'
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
  tenant.plan = 'pro'
  tenant.noteLimit = null
  await tenant.save()
  res.status(200).json({ message: 'Upgraded' })
}
