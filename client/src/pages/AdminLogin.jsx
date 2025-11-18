import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function AdminLogin() {
  const { adminLogin } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    try {
      await adminLogin(email, password)
      setMessage('Logged in as admin')
    } catch (e) {
      const msg = e?.response?.data?.message || 'Login failed. Check credentials and server.'
      setMessage(msg)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto border rounded p-6 space-y-3">
      <h2 className="text-xl font-semibold">Admin Login</h2>
      <input type="text" className="border rounded px-3 py-2 w-full" placeholder="Username or Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" className="border rounded px-3 py-2 w-full" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="bg-gray-900 text-white rounded px-4 py-2 w-full" type="submit">Login</button>
      {message && <p className="text-sm mt-2">{message}</p>}
    </form>
  )
}