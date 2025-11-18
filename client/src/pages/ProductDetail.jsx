import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal.jsx'
import DatePickerModal from '../components/DatePickerModal.jsx'
import ImageGallery from '../components/ImageGallery.jsx'

export default function ProductDetail() {
  const { id } = useParams()
  const { user, loginWithGoogle } = useAuth()
  const [product, setProduct] = useState(null)
  const [bids, setBids] = useState([])
  const [amount, setAmount] = useState('')
  const [buyDate, setBuyDate] = useState('')
  const [buySlot, setBuySlot] = useState('')
  const [buyNote, setBuyNote] = useState('')
  const [message, setMessage] = useState('')
  const [showBidWarning, setShowBidWarning] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [timeLeft, setTimeLeft] = useState('')
  const [isAuctionClosed, setIsAuctionClosed] = useState(false)

  const socket = useMemo(() => io(api.defaults.baseURL, { withCredentials: true }), [])

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => {
      setProduct(res.data.product)
      setBids(res.data.bids)
    })
  }, [id])

  // Countdown timer for bidding end
  useEffect(() => {
    if (!product?.biddingEndAt) return
    const end = new Date(product.biddingEndAt).getTime()
    const updateTimer = () => {
      const now = Date.now()
      const diff = end - now
      if (diff <= 0) {
        setTimeLeft('Ended')
        setIsAuctionClosed(true)
      } else {
        const hrs = Math.floor(diff / 3600000)
        const mins = Math.floor((diff % 3600000) / 60000)
        const secs = Math.floor((diff % 60000) / 1000)
        setTimeLeft(`${hrs}h ${mins}m ${secs}s`)
      }
    }
    updateTimer()
    const iv = setInterval(updateTimer, 1000)
    return () => clearInterval(iv)
  }, [product?.biddingEndAt])

  useEffect(() => {
    socket.emit('join:product', id)
    socket.on('bid:update', (payload) => {
      if (payload.productId === id) {
        setProduct((prev) => ({ ...prev, highestBid: payload.highestBid }))
        setBids((prev) => [payload.bid, ...prev])
      }
    })
    socket.on('auction:closed', (payload) => {
      if (payload.productId === id) {
        setIsAuctionClosed(true)
        setTimeLeft('Ended')
      }
    })
    return () => {
      socket.disconnect()
    }
  }, [id, socket])

  if (!product) return <div className="p-6">Loading...</div>

  const currentHighest = product.highestBid || 0
  const minInc = product.minBidIncrement || 1
  const requiredMin = currentHighest + minInc

  const placeBid = async () => {
    if (!user) {
      setMessage('Please sign in with Google to place bids.')
      return
    }
    if (isAuctionClosed) {
      alert('Auction is closed')
      return
    }
    const amt = Number(amount)
    if (!amt || amt < requiredMin) {
      setShowBidWarning(true)
      return
    }
    try {
      const res = await api.post(`/bids/${id}`, { amount: amt })
      setAmount('')
      setMessage('Bid placed!')
      setBids((prev) => [res.data, ...prev])
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to place bid')
    }
  }

  const buyNow = async () => {
    if (!user) {
      setMessage('Please sign in with Google to buy now.')
      return
    }
    setShowDatePicker(true)
  }

  return (
    <>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <ImageGallery images={product.images} title={product.title} />
        </div>
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">{product.title}</h2>
          <p className="mt-3 text-gray-700">{product.description}</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-sm">Price: Rs. {product.price}</span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-200 text-sm">Highest Bid: {currentHighest}</span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-200 text-sm">Min Increment: {minInc}</span>
            {product.biddingEndAt && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-sm">Time left: {timeLeft || '—'}</span>
            )}
          </div>
          <div className="mt-6 flex gap-2">
            <input
              type="number"
              placeholder="Enter your bid"
              className="border rounded px-3 py-2 flex-1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isAuctionClosed}
            />
            <button className="bg-brand-600 hover:bg-brand-700 text-white rounded px-4 py-2" onClick={placeBid} disabled={isAuctionClosed}>
              Place Bid
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-600">Minimum next bid: Rs. {requiredMin}</p>
          <div className="mt-4">
            <button className="bg-brand-600 hover:bg-brand-700 text-white rounded px-4 py-2" onClick={buyNow}>
              Buy Now
            </button>
          </div>
          {!user && (
            <button className="mt-6 bg-gray-800 hover:bg-black text-white rounded px-4 py-2" onClick={loginWithGoogle}>
              Sign in with Google
            </button>
          )}
          {message && <p className="mt-3 text-sm text-green-700">{message}</p>}
        </div>
      </div>

      <div className="mt-10">
        <h3 className="text-lg font-semibold">Recent Bids</h3>
        <ul className="mt-2 space-y-2">
          {bids.map((b) => (
            <li key={b._id} className="border rounded p-2 flex items-center justify-between bg-white">
              <span>Rs. {b.amount}</span>
              <span className="text-xs text-gray-500">{new Date(b.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
      {/* Bid Warning Modal */}
      <Modal
        open={showBidWarning}
        title="Bid too low"
        onClose={() => setShowBidWarning(false)}
        actions={<button className="px-3 py-1 bg-brand-600 text-white rounded" onClick={() => setShowBidWarning(false)}>OK</button>}
      >
        Your bid is lower than the current highest bid. Please increase your bid.
      </Modal>

      {/* Buy-Now Date Picker Modal */}
      <DatePickerModal
        open={showDatePicker}
        date={buyDate}
        setDate={setBuyDate}
        slot={buySlot}
        setSlot={setBuySlot}
        note={buyNote}
        setNote={setBuyNote}
        onClose={() => setShowDatePicker(false)}
        onConfirm={async () => {
          try {
            const res = await api.post(`/orders/buy-now/${id}`, { deliveryDate: buyDate || null, deliverySlot: buySlot || '', deliveryNote: buyNote || '' })
            setMessage('Buy-now order created!')
            setBuyDate('')
            setBuySlot('')
            setBuyNote('')
          } catch (e) {
            alert(e.response?.data?.message || 'Failed to create order')
          } finally {
            setShowDatePicker(false)
          }
        }}
      />
    </>
  )
}