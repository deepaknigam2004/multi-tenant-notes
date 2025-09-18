import { connect } from '../../../lib/db'
import Note from '../../../lib/models/Note'
import { getUserFromReq, setCors } from '../../../lib/middleware'

export default async function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  await connect()
  const ctx = await getUserFromReq(req)
  if (!ctx) return res.status(401).json({ message: 'Unauthorized' })
  const { user } = ctx
  const { id } = req.query
  const note = await Note.findById(id)
  if (!note) return res.status(404).json({ message: 'Note not found' })
  if (String(note.tenant) !== String(user.tenant)) return res.status(403).json({ message: 'Forbidden' })
  if (req.method === 'GET') return res.status(200).json({ note })
  if (req.method === 'PUT') {
    const { title, content } = req.body || {}
    if (title !== undefined) note.title = title
    if (content !== undefined) note.content = content
    await note.save()
    return res.status(200).json({ note })
  }
  if (req.method === 'DELETE') {
    await note.deleteOne()
    return res.status(200).json({ message: 'Deleted' })
  }
  res.status(405).json({ message: 'Method not allowed' })
}
