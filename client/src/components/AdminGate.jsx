import { useAuth } from '../context/AuthContext'
import AdminLogin from '../pages/AdminLogin.jsx'
import AdminDashboard from '../pages/AdminDashboard.jsx'

export default function AdminGate() {
  const { user, loading } = useAuth()

  if (loading) return <div className="p-6">Loading...</div>

  // Hide dashboard entirely unless an admin is authenticated
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-900 flex items-center justify-center">
        <AdminLogin />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <AdminDashboard />
      </div>
    </div>
  )
}