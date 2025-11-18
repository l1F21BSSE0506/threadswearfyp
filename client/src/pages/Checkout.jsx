import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext.jsx'

export default function Checkout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [shipping, setShipping] = useState({
    name: '', phone: '', addressLine1: '', addressLine2: '', city: '', postalCode: ''
  })
  const [paymentMethod, setPaymentMethod] = useState('cod')

  const orderId = useMemo(() => {
    // Extract /checkout/:orderId from the path since we don’t use Route params here
    const parts = (location.pathname || '').split('/').filter(Boolean)
    // ['checkout', ':orderId'] expected
    return parts.length >= 2 && parts[0] === 'checkout' ? parts[1] : ''
  }, [location.pathname])

  useEffect(() => {
    if (!orderId) return
    api.get(`/orders/${orderId}`).then((res) => setOrder(res.data)).catch(() => {})
  }, [orderId])

  const submit = async () => {
    setMessage('')
    if (!user) { setMessage('Login required'); return }
    try {
      setBusy(true)
      const res = await api.post(`/orders/${orderId}/checkout`, {
        shippingAddress: shipping,
        paymentMethod,
      })
      setOrder(res.data)
      setMessage('Order confirmed. Cash on Delivery selected.')
      setTimeout(() => navigate('/'), 1500)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Checkout failed'
      setMessage(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-2xl font-semibold">Billing & Delivery</h1>
        <div className="mt-2 text-sm text-neutral-600">Provide your address and select Cash on Delivery.</div>

        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-semibold">Shipping Address</h2>
            <div className="mt-3 space-y-3">
              <input className="w-full border rounded px-3 py-2" placeholder="Full name" value={shipping.name} onChange={(e) => setShipping((s) => ({ ...s, name: e.target.value }))} />
              <input className="w-full border rounded px-3 py-2" placeholder="Phone" value={shipping.phone} onChange={(e) => setShipping((s) => ({ ...s, phone: e.target.value }))} />
              <input className="w-full border rounded px-3 py-2" placeholder="Address line 1" value={shipping.addressLine1} onChange={(e) => setShipping((s) => ({ ...s, addressLine1: e.target.value }))} />
              <input className="w-full border rounded px-3 py-2" placeholder="Address line 2 (optional)" value={shipping.addressLine2} onChange={(e) => setShipping((s) => ({ ...s, addressLine2: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <input className="border rounded px-3 py-2" placeholder="City" value={shipping.city} onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))} />
                <input className="border rounded px-3 py-2" placeholder="Postal code" value={shipping.postalCode} onChange={(e) => setShipping((s) => ({ ...s, postalCode: e.target.value }))} />
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-lg font-semibold">Payment</h2>
            <div className="mt-3 space-y-2">
              <label className="flex items-center gap-2">
                <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                <span>Cash on Delivery</span>
              </label>
              <div className="text-xs text-neutral-600">Pay in cash when your package arrives.</div>
            </div>
            <div className="mt-6">
              <button className="px-4 py-2 rounded bg-neutral-900 text-white disabled:opacity-50" onClick={submit} disabled={busy}>{busy ? 'Processing…' : 'Confirm Order'}</button>
            </div>
            {message && (
              <div className="mt-3 text-sm text-brand-700">{message}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}