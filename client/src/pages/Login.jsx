import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, loginWithGoogle } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/')
  }, [user, navigate])

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border p-6">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-2 text-gray-600">Sign in to continue bidding and chatting.</p>
      <button
        className="mt-6 w-full px-4 py-2.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
        onClick={loginWithGoogle}
      >
        Continue with Google
      </button>
      <p className="mt-4 text-sm text-gray-600">
        Admin user? <a href="/admin" className="text-emerald-700 hover:underline">Login here</a>
      </p>
    </div>
  )
}