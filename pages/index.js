import { useState } from 'react'
import { useRouter } from 'next/router'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('password')
  const [error, setError] = useState('')
  const router = useRouter()

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Login failed')
      // save token and user info
      localStorage.setItem('token', data.token)
      localStorage.setItem('tenantSlug', data.tenant.slug)
      localStorage.setItem('role', data.user.role)
      router.push('/notes')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <header><h1>Multi-Tenant Notes — Login</h1></header>
      <form onSubmit={submit}>
        <label>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email" />
        <label>Password</label>
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="password" />
        <button type="submit">Login</button>
        {error && <p style={{color:'red'}}>{error}</p>}
      </form>
      <hr />
      <div>
        <p><strong>Test accounts (password = password):</strong></p>
        <ul>
          <li>admin@acme.test</li>
          <li>user@acme.test</li>
          <li>admin@globex.test</li>
          <li>user@globex.test</li>
        </ul>
      </div>
    </div>
  )
}
