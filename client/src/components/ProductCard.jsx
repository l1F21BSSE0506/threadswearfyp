import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProductCard({ product, onView }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [bidAmount, setBidAmount] = useState('')
  const [busyBid, setBusyBid] = useState(false)
  const [busyBuy, setBusyBuy] = useState(false)
  const [message, setMessage] = useState(null)
  const [showSchedule, setShowSchedule] = useState(false)
  const [schedule, setSchedule] = useState({ date: '', slot: 'morning', note: '' })

  const image = product.images?.[0] ||
    'https://images.unsplash.com/photo-1520975682035-0f55d06f7f5e?q=80&w=1200&auto=format&fit=crop'

  const highestBid = Number(product.highestBid || 0)
  const minInc = Number(product.minBidIncrement || 0)
  const minNextBid = (highestBid || Number(product.price || 0)) + (minInc || 0)
  const isAuctionClosed = product.biddingStatus === 'closed' || (product.biddingEndAt && Date.now() > new Date(product.biddingEndAt).getTime())

  const placeQuickBid = async (e) => {
    e.stopPropagation()
    setMessage(null)
    if (!user) {
      setMessage({ type: 'error', text: 'Login required to place bids.' })
      return
    }
    if (isAuctionClosed) {
      setMessage({ type: 'error', text: 'Auction is closed for this product.' })
      return
    }
    const amount = Number(bidAmount)
    if (!amount || amount < minNextBid) {
      setMessage({ type: 'error', text: `Enter at least Rs. ${minNextBid}.` })
      return
    }
    try {
      setBusyBid(true)
      await api.post(`/bids/${product._id}`, { amount })
      setMessage({ type: 'success', text: 'Bid placed! Open details to see updates.' })
      setBidAmount('')
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to place bid.'
      setMessage({ type: 'error', text: msg })
    } finally {
      setBusyBid(false)
    }
  }

  const buyFixedPrice = (e) => {
    e.stopPropagation()
    setMessage(null)
    if (!user) {
      setMessage({ type: 'error', text: 'Login required to buy.' })
      return
    }
    setShowSchedule(true)
  }

  const confirmSchedule = async () => {
    try {
      setBusyBuy(true)
      const res = await api.post(`/orders/buy-now/${product._id}`, {
        deliveryDate: schedule.date || null,
        deliverySlot: schedule.slot || '',
        deliveryNote: schedule.note || ''
      })
      const order = res.data
      setShowSchedule(false)
      navigate(`/checkout/${order._id}`)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to create order.'
      setMessage({ type: 'error', text: msg })
    } finally {
      setBusyBuy(false)
    }
  }

  return (
    <div
      className="group rounded-2xl overflow-hidden border border-neutral-200 hover:border-neutral-900/20 hover:shadow-xl hover:lift transition-all duration-300 bg-white animate-fadeIn"
      role="button"
      tabIndex={0}
      onClick={() => onView?.(product._id)}
      onKeyDown={(e) => { if (e.key === 'Enter') onView?.(product._id) }}
      aria-label={`View details for ${product.title}`}
    >
      <div className="relative overflow-hidden">
        <img src={image} alt={product.title} className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute top-4 left-4 px-2 py-1 rounded-full text-xs bg-black/70 text-white backdrop-blur">
          Highest Bid: {product.highestBid || 0}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-heading text-lg text-neutral-900 line-clamp-1 group-hover:text-black">{product.title}</h3>
        <p className="mt-1 text-sm text-neutral-600">Rs. {product.price}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
            <span className="h-2 w-2 rounded-full bg-black"></span>
            Live bidding
          </span>
          <button
            className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-900 text-xs border border-neutral-300 hover:bg-neutral-200"
            onClick={(e) => { e.stopPropagation(); onView?.(product._id) }}
            aria-label="View details"
          >
            View details
          </button>
        </div>
        {/* Quick actions: bid and buy-now */}
        <div className="mt-4 space-y-2">
          {isAuctionClosed ? (
            <div className="text-xs text-neutral-500">Auction closed</div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={minNextBid}
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                placeholder={`Min next bid: Rs. ${minNextBid}`}
                className="flex-1 border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                className="px-3 py-2 rounded-lg bg-black text-white text-xs disabled:opacity-50 hover:bg-neutral-900"
                onClick={placeQuickBid}
                disabled={busyBid}
              >
                {busyBid ? 'Placing…' : 'Place Bid'}
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              className="px-3 py-2 rounded-lg bg-neutral-900 text-white text-xs disabled:opacity-50 hover:bg-black"
              onClick={buyFixedPrice}
              disabled={busyBuy}
            >
              {busyBuy ? 'Processing…' : 'Buy Fixed Price'}
            </button>
          </div>
          {showSchedule && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowSchedule(false)}>
              <div className="bg-white rounded-2xl shadow-xl w-[90%] max-w-md p-4" onClick={(e) => e.stopPropagation()}>
                <h4 className="text-lg font-semibold">Schedule Delivery</h4>
                <div className="mt-3 space-y-3">
                  <label className="block text-sm">Delivery date
                    <input type="date" className="mt-1 w-full border rounded px-3 py-2" value={schedule.date} onChange={(e) => setSchedule((s) => ({ ...s, date: e.target.value }))} />
                  </label>
                  <label className="block text-sm">Delivery slot
                    <select className="mt-1 w-full border rounded px-3 py-2" value={schedule.slot} onChange={(e) => setSchedule((s) => ({ ...s, slot: e.target.value }))}>
                      <option value="morning">Morning (9am–12pm)</option>
                      <option value="afternoon">Afternoon (12pm–4pm)</option>
                      <option value="evening">Evening (4pm–8pm)</option>
                    </select>
                  </label>
                  <label className="block text-sm">Note (optional)
                    <textarea className="mt-1 w-full border rounded px-3 py-2" rows={3} value={schedule.note} onChange={(e) => setSchedule((s) => ({ ...s, note: e.target.value }))} />
                  </label>
                </div>
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button className="px-3 py-2 rounded bg-neutral-100 hover:bg-neutral-200" onClick={() => setShowSchedule(false)}>Cancel</button>
                  <button className="px-3 py-2 rounded bg-black text-white disabled:opacity-50 hover:bg-neutral-900" onClick={confirmSchedule} disabled={busyBuy}>Confirm & Continue</button>
                </div>
              </div>
            </div>
          )}
          {message && (
            <div className={`text-xs ${message.type === 'error' ? 'text-red-600' : 'text-green-600'}`}>{message.text}</div>
          )}
        </div>
      </div>
    </div>
  )
}