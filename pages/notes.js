import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'

export default function NotesPage() {
  const router = useRouter()
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const tenantSlug = typeof window !== 'undefined' ? localStorage.getItem('tenantSlug') : null
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null

  useEffect(()=> {
    if (!token) { router.push('/'); return }
    fetchNotes()
  }, [])

  async function fetchNotes() {
    setLoading(true)
    const res = await fetch('/notes', { headers: { Authorization: 'Bearer ' + token } })
    if (res.status === 401) { localStorage.clear(); router.push('/'); return }
    const data = await res.json()
    setNotes(data.notes || [])
    setInfo(data.info || null)
    setLoading(false)
  }

  async function createNote(e) {
    e.preventDefault()
    const res = await fetch('/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ title, content })
    })
    const data = await res.json()
    if (!res.ok) { alert(data.message || 'Error'); return }
    setTitle(''); setContent('')
    fetchNotes()
  }

  async function deleteNote(id) {
    if (!confirm('Delete note?')) return
    await fetch('/notes/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } })
    fetchNotes()
  }

  async function upgrade() {
    const res = await fetch('/tenants/' + tenantSlug + '/upgrade', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token }
    })
    if (!res.ok) {
      const d = await res.json()
      alert(d.message || 'Upgrade failed')
      return
    }
    alert('Upgraded to Pro')
    fetchNotes()
  }

  return (
    <div className="container">
      <header>
        <h1>Notes</h1>
        <div>
          <button onClick={() => { localStorage.clear(); router.push('/') }}>Logout</button>
        </div>
      </header>

      {info && info.atLimit && (
        <div className="banner">
          <strong>Note limit reached ({info.count}/{info.limit})</strong>
          <div>
            <button onClick={upgrade} disabled={role !== 'Admin'}>{role === 'Admin' ? 'Upgrade to Pro' : 'Upgrade to Pro (Admin only)'}</button>
          </div>
        </div>
      )}

      <form onSubmit={createNote}>
        <label>Title</label>
        <input value={title} onChange={e=>setTitle(e.target.value)} />
        <label>Content</label>
        <textarea value={content} onChange={e=>setContent(e.target.value)} />
        <button type="submit">Create Note</button>
      </form>

      <hr />

      {loading ? <p>Loading...</p> : notes.length === 0 ? <p>No notes yet</p> : (
        notes.map(n => (
          <div className="note" key={n._id}>
            <h3>{n.title}</h3>
            <p>{n.content}</p>
            <small>Created: {new Date(n.createdAt).toLocaleString()}</small>
            <div>
              <button onClick={() => deleteNote(n._id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
