import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function ProductDetailOverlay({ id, onClose }) {
  const [data, setData] = useState({ product: null, bids: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    api.get(`/products/${id}`)
      .then((res) => setData(res.data))
      .catch((e) => setError(e?.response?.data?.message || 'Failed to load product'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Close overlay" />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-heading font-bold">Product Details</h2>
          <button className="px-3 py-1 rounded bg-neutral-100 hover:bg-neutral-200" onClick={onClose} aria-label="Close">Close</button>
        </div>
        {loading && <div className="p-6">Loading...</div>}
        {error && <div className="p-4 rounded border border-red-200 bg-red-50 text-red-700">{error}</div>}
        {!loading && !error && data.product && (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <img src={data.product.images?.[0]} alt={data.product.title} className="w-full h-64 object-cover rounded-xl border" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">{data.product.title}</h3>
              <p className="mt-2 text-neutral-700">{data.product.description}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-sm">Rs. {data.product.price}</span>
                <span className="px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-sm">Status: {data.product.status}</span>
              </div>
              <div className="mt-6">
                <h4 className="font-medium">Recent Bids</h4>
                <ul className="mt-2 space-y-2">
                  {data.bids.map((b) => (
                    <li key={b._id} className="border rounded p-2 flex items-center justify-between">
                      <span>Rs. {b.amount}</span>
                      <span className="text-xs text-neutral-500">{new Date(b.createdAt).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}