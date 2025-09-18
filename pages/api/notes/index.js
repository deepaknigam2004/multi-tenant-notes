import { connect } from '../../../lib/db'
import Note from '../../../lib/models/Note'
import Tenant from '../../../lib/models/Tenant'
import { getUserFromReq, setCors } from '../../../lib/middleware'

export default async function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  await connect()
  const ctx = await getUserFromReq(req)
  if (!ctx) return res.status(401).json({ message: 'Unauthorized' })
  const { user } = ctx
  if (req.method === 'GET') {
    const notes = await Note.find({ tenant: user.tenant }).sort({ createdAt: -1 })
    const tenant = await Tenant.findById(user.tenant)
    const info = { count: notes.length, limit: tenant.noteLimit || 'unlimited', atLimit: false }
    if (tenant.plan === 'free' && tenant.noteLimit !== null && notes.length >= tenant.noteLimit) info.atLimit = true
    return res.status(200).json({ notes, info })
  }
  if (req.method === 'POST') {
    const { title, content } = req.body || {}
    if (!title) return res.status(400).json({ message: 'Missing title' })
    const tenant = await Tenant.findById(user.tenant)
    const count = await Note.countDocuments({ tenant: user.tenant })
    if (tenant.plan === 'free' && tenant.noteLimit !== null && count >= tenant.noteLimit) {
      return res.status(403).json({ message: 'Note limit reached' })
    }
    const note = new Note({ title, content, tenant: user.tenant, owner: user._id })
    await note.save()
    return res.status(201).json({ note })
  }
  res.status(405).json({ message: 'Method not allowed' })
}
