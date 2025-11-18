import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api, API_URL } from '../lib/api'
import { io } from 'socket.io-client'
import { getUserDisplay } from '../lib/userCache'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('products')
  const [inboxStartUserId, setInboxStartUserId] = useState('')

  if (!user || user.role !== 'admin') {
    return <div className="p-6">Admin access required.</div>
  }

  return (
    <div>
      <div className="mb-4">
        <div className="inline-flex items-center rounded-full border border-neutral-300 bg-white shadow-sm">
          {['products', 'bids', 'orders', 'inbox'].map((t) => (
            <button
              key={t}
              className={`px-4 py-2 text-sm rounded-full ${tab === t ? 'bg-black text-white' : 'text-neutral-800 hover:bg-neutral-100'}`}
              onClick={() => setTab(t)}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      {tab === 'products' && <ProductsAdmin />}
      {tab === 'bids' && (
        <BidsAdmin onMessageBidder={(uid) => { if (uid) { setInboxStartUserId(uid); setTab('inbox') } }} />
      )}
      {tab === 'orders' && (
        <OrdersAdmin onMessageUser={(uid) => { if (uid) { setInboxStartUserId(uid); setTab('inbox') } }} />
      )}
      {tab === 'inbox' && (
        <InboxAdmin startUserId={inboxStartUserId} onConsumeStart={() => setInboxStartUserId('')} />
      )}
    </div>
  )
}

function ProductsAdmin() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ title: '', price: '', description: '', images: '', category: '', minBidIncrement: '', biddingEndAt: '', startAuction: true })
  const [auctionEdits, setAuctionEdits] = useState({})
  const parsedImages = form.images
    ? form.images.split(',').map((s) => s.trim()).filter(Boolean)
    : []
  useEffect(() => {
    api.get('/products').then((res) => setProducts(res.data))
  }, [])
  const create = async () => {
    const body = {
      title: form.title,
      price: Number(form.price),
      description: form.description,
      images: form.images ? form.images.split(',').map((s) => s.trim()) : [],
      category: form.category,
      minBidIncrement: form.minBidIncrement ? Number(form.minBidIncrement) : undefined,
      biddingEndAt: form.biddingEndAt ? new Date(form.biddingEndAt) : undefined,
      biddingStatus: form.startAuction ? 'active' : 'closed',
    }
    const res = await api.post('/products', body)
    setProducts((prev) => [res.data, ...prev])
    setForm({ title: '', price: '', description: '', images: '', category: '', minBidIncrement: '', biddingEndAt: '', startAuction: true })
  }
  const update = async (id, patch) => {
    try {
      const res = await api.put(`/products/${id}`, patch)
      setProducts((prev) => prev.map((p) => (p._id === id ? res.data : p)))
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to update product')
    }
  }
  const remove = async (id) => {
    try {
      await api.delete(`/products/${id}`)
      setProducts((prev) => prev.filter((p) => p._id !== id))
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to delete product')
    }
  }
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-1 border rounded-2xl p-4 space-y-2 bg-white shadow-sm">
        <h3 className="font-semibold">Add Product</h3>
        <input className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        <input className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" placeholder="Price" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
        <textarea className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        <input className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" placeholder="Category (optional)" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
        <input className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" placeholder="Images (comma-separated URLs)" value={form.images} onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))} />
        <div className="grid grid-cols-2 gap-2">
          <input className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" type="number" min="1" placeholder="Min Bid Increment" value={form.minBidIncrement} onChange={(e) => setForm((f) => ({ ...f, minBidIncrement: e.target.value }))} />
          <input className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-black" type="datetime-local" placeholder="Bidding End" value={form.biddingEndAt} onChange={(e) => setForm((f) => ({ ...f, biddingEndAt: e.target.value }))} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.startAuction} onChange={(e) => setForm((f) => ({ ...f, startAuction: e.target.checked }))} />
          Start Auction
        </label>
        <p className="text-xs text-gray-600">Tip: Paste image URLs from Cloudinary/Imgur. Separate with commas.</p>
        {parsedImages.length > 0 && (
          <div className="grid grid-cols-4 gap-2 pt-2">
            {parsedImages.map((src, i) => (
              <div key={i} className="rounded-lg overflow-hidden border bg-white">
                <img src={src} alt={`preview ${i + 1}`} className="w-full h-20 object-cover" />
              </div>
            ))}
          </div>
        )}
        <button className="bg-black hover:bg-neutral-900 text-white rounded px-4 py-2 w-full" onClick={create}>Create</button>
      </div>
      <div className="md:col-span-2 grid gap-3">
        {products.map((p) => (
          <div key={p._id} className="border rounded-2xl p-4 bg-white shadow-sm">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{p.title}</div>
                <div className="text-sm text-gray-600">Rs. {p.price}</div>
                <div className="text-sm">Status: {p.status}</div>
                <div className="text-sm">Highest Bid: {p.highestBid || 0}</div>
                <div className="text-sm">Min Inc: {p.minBidIncrement || 1}</div>
                {p.biddingEndAt && <div className="text-sm">Ends: {new Date(p.biddingEndAt).toLocaleString()}</div>}
                <div className="text-sm">Auction: {p.biddingStatus || 'active'}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => update(p._id, { status: 'available' })}>Mark Available</button>
                <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => update(p._id, { status: 'sold' })}>Mark Sold</button>
                <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => remove(p._id)}>Delete</button>
              </div>
            </div>
            {/* Auction customization controls removed by request */}
          </div>
        ))}
      </div>
    </div>
  )
}

function BidsAdmin({ onMessageBidder }) {
  const [productId, setProductId] = useState('')
  const [bids, setBids] = useState([])
  const [product, setProduct] = useState(null)
  const [closing, setClosing] = useState(false)
  const [productsList, setProductsList] = useState([])
  const [autoLive, setAutoLive] = useState(true)
  const socketRef = useRef(null)

  // Load all products and choose first active by default
  useEffect(() => {
    let mounted = true
    api.get('/products')
      .then((res) => {
        if (!mounted) return
        const list = res.data || []
        setProductsList(list)
        const firstActive = list.find((p) => p.biddingStatus === 'active')
        if (firstActive) setProductId(firstActive._id)
      })
      .catch(() => setProductsList([]))
    return () => { mounted = false }
  }, [])

  const load = async () => {
    if (!productId) return
    const [bidsRes, prodRes] = await Promise.all([
      api.get(`/bids/product/${productId}`),
      api.get(`/products/${productId}`)
    ])
    setBids(bidsRes.data)
    setProduct(prodRes.data?.product || null)
  }

  // Auto-load when product selection changes
  useEffect(() => {
    load()
  }, [productId])

  // Live updates via Socket.IO
  useEffect(() => {
    if (!autoLive || !productId) return
    if (!socketRef.current) {
      socketRef.current = io(API_URL, { withCredentials: true })
    }
    const s = socketRef.current
    s.emit('join:product', productId)
    const onBidUpdate = (payload) => {
      if (!payload || String(payload.productId) !== String(productId)) return
      const { highestBid, bid } = payload
      if (highestBid) setProduct((prev) => (prev ? { ...prev, highestBid } : prev))
      if (bid) setBids((prev) => {
        // Avoid duplicates if the list was just reloaded
        if (prev.find((b) => b._id === bid._id)) return prev
        return [bid, ...prev]
      })
    }
    const onClosed = (payload) => {
      if (!payload || String(payload.productId) !== String(productId)) return
      setProduct((prev) => (prev ? { ...prev, biddingStatus: 'closed' } : prev))
    }
    s.on('bid:update', onBidUpdate)
    s.on('auction:closed', onClosed)
    return () => {
      s.off('bid:update', onBidUpdate)
      s.off('auction:closed', onClosed)
    }
  }, [autoLive, productId])
  const setStatus = async (bidId, status) => {
    const res = await api.put(`/bids/${bidId}/status`, { status })
    setBids((prev) => prev.map((b) => (b._id === bidId ? res.data : b)))
  }
  const sellToBidder = async (bidId) => {
    try {
      const res = await api.post(`/bids/${bidId}/sell`)
      // Update product details and mark bid accepted
      setProduct(res.data.product)
      setBids((prev) => prev.map((b) => (b._id === bidId ? res.data.bid : b)))
      alert('Marked as sold to this user and notified buyer via email.')
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to mark sold')
    }
  }
  const closeAuction = async () => {
    if (!productId) return
    try {
      setClosing(true)
      const res = await api.put(`/products/${productId}/auction/close`)
      setProduct(res.data)
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to close auction')
    } finally {
      setClosing(false)
    }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <select className="border rounded px-3 py-2 min-w-64 focus:outline-none focus:ring-2 focus:ring-black" value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Select a product…</option>
          {productsList.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title} ({p.biddingStatus || 'active'})
            </option>
          ))}
        </select>
        <button className="bg-black hover:bg-neutral-900 text-white rounded px-4 py-2" onClick={load}>Refresh</button>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={autoLive} onChange={(e) => setAutoLive(e.target.checked)} />
          Live updates
        </label>
      </div>
      {product && (
        <div className="border rounded-2xl p-4 bg-white mb-3 flex items-center gap-3 shadow-sm">
          <img src={product.images?.[0]} alt="thumb" className="w-16 h-16 object-cover rounded border" />
          <div className="flex-1">
            <div className="font-semibold">{product.title}</div>
            <div className="text-sm text-gray-600">Highest Bid: Rs. {product.highestBid || 0}</div>
            <div className="text-sm">Min Increment: {product.minBidIncrement || 1}</div>
            <div className="text-sm">Status: {product.biddingStatus || 'active'}</div>
            {product.biddingEndAt && (
              <div className="text-sm">Ends: {new Date(product.biddingEndAt).toLocaleString()}</div>
            )}
          </div>
          <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={closeAuction} disabled={closing || product.biddingStatus === 'closed'}>
            {closing ? 'Closing…' : 'Close Auction'}
          </button>
          {bids[0]?.user?._id && (
            <button
              className="px-3 py-1 border rounded hover:bg-neutral-100"
              onClick={() => onMessageBidder && onMessageBidder(bids[0].user._id)}
              title="Open chat with current highest bidder"
            >
              Message Highest Bidder
            </button>
          )}
        </div>
      )}
      <div className="space-y-2">
        {bids.map((b) => (
          <div key={b._id} className="border rounded-2xl p-4 bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Rs. {b.amount}</div>
                <div className="text-xs text-gray-600">{new Date(b.createdAt).toLocaleString()}</div>
                {b.user && (
                  <div className="text-sm">Bidder: {b.user.name} <span className="text-xs text-gray-500">{b.user.email}</span></div>
                )}
                <div className="text-xs text-gray-500">Status: {b.status}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => sellToBidder(b._id)}>Sold to this user</button>
                <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => setStatus(b._id, 'rejected')}>Deny</button>
                <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => setStatus(b._id, 'pending')}>Pending</button>
                {b.user?._id && (
                  <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => onMessageBidder && onMessageBidder(b.user._id)}>Message Bidder</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {bids.length === 0 && product && (
          <div className="text-sm text-gray-600">No bids yet.</div>
        )}
      </div>
    </div>
  )
}

function OrdersAdmin({ onMessageUser }) {
  const [orders, setOrders] = useState([])
  useEffect(() => {
    api.get('/orders').then((res) => setOrders(res.data))
  }, [])
  const setStatus = async (id, status) => {
    const res = await api.put(`/orders/${id}/status`, { status })
    setOrders((prev) => prev.map((o) => (o._id === id ? res.data : o)))
  }
  return (
    <div className="space-y-2">
      {orders.map((o) => (
        <div key={o._id} className="border rounded-2xl p-4 bg-white shadow-sm">
          <div className="font-medium">{o.product?.title} - Rs. {o.price}</div>
          <div className="text-sm">Delivery: {o.deliveryDate ? new Date(o.deliveryDate).toLocaleDateString() : 'N/A'}</div>
          {o.deliverySlot && <div className="text-sm">Slot: {o.deliverySlot}</div>}
          {o.deliveryNote && <div className="text-sm">Note: {o.deliveryNote}</div>}
          <div className="text-sm">Status: {o.status}</div>
          <div className="flex gap-2 mt-2">
            <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => setStatus(o._id, 'sold')}>Sold</button>
            <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => setStatus(o._id, 'pending')}>Pending</button>
            <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => setStatus(o._id, 'delivered')}>Delivered</button>
            {o.user?._id && (
              <button className="px-3 py-1 border rounded hover:bg-neutral-100" onClick={() => onMessageUser && onMessageUser(o.user._id)}>Message User</button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function InboxAdmin({ startUserId, onConsumeStart }) {
  const { user } = useAuth()
  const socket = useMemo(() => io(API_URL, { withCredentials: true }), [])
  const isValidObjectId = (v) => typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v)

  // Conversations sidebar (session-only for now)
  const [conversations, setConversations] = useState([]) // [{ userId, name }]
  const [activeIndex, setActiveIndex] = useState(-1)

  // Active room and messages
  const active = conversations[activeIndex]
  const room = active && isValidObjectId(String(active.userId)) ? `user:${active.userId}:admin` : ''
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [openedFromOrdersName, setOpenedFromOrdersName] = useState('')
  const ordersBannerTimerRef = useRef(null)
  const logRef = useRef(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [messages])

  // Join room and wire sockets when active changes
  // Load conversations once (merge, don't override manual additions)
  useEffect(() => {
    let mounted = true
    api.get('/chat/inbox/conversations').then(async (res) => {
      const list = res.data || []
      // Filter out invalid conversations (e.g., undefined/null or malformed ids)
      const valid = list.filter((c) => isValidObjectId(String(c.userId)))
      const withNames = await Promise.all(valid.map(async (c) => {
        const info = await getUserDisplay(c.userId)
        return { userId: c.userId, name: info.name }
      }))
      if (!mounted) return
      setConversations((prev) => {
        // Clean any invalid entries from current state
        const cleanedPrev = prev.filter((p) => isValidObjectId(String(p.userId)))
        const existing = new Set(cleanedPrev.map((p) => String(p.userId)))
        const merged = [...cleanedPrev]
        for (const c of withNames) {
          if (!existing.has(String(c.userId))) merged.push(c)
        }
        return merged
      })
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  // Wire sockets and load messages when active room changes
  useEffect(() => {
    if (!room) return
    socket.emit('join:room', { room, userId: user?._id || user?.id })
    api.get(`/chat/room/${room}`).then((res) => setMessages(res.data)).then(() => {
      // mark others' messages as read for this admin
      api.post(`/chat/room/${room}/read`).catch(() => {})
    })

    const onMessage = (msg) => {
      if (msg.room === room) setMessages((prev) => [...prev, msg])
    }
    const onTyping = ({ room: rr, userId }) => {
      const selfId = String(user?._id || user?.id)
      if (rr !== room || !userId || String(userId) === selfId) return
      setTyping(true)
      clearTimeout(window.__adminTypingTimer)
      window.__adminTypingTimer = setTimeout(() => setTyping(false), 1500)
    }
    const onRead = ({ room: rr, userId }) => {
      const selfId = String(user?._id || user?.id)
      if (rr !== room || !userId || String(userId) === selfId) return
      // mark admin-sent messages as read locally
      setMessages((prev) => prev.map((m) => {
        if (String(m.from) === selfId) return { ...m, readAt: m.readAt || new Date().toISOString() }
        return m
      }))
    }
    const onUndelivered = ({ room: rr, messageId }) => {
      if (rr !== room) return
      setSendInfo('Buyer is offline. Message will deliver when they join.')
      clearTimeout(window.__adminInfoTimer)
      window.__adminInfoTimer = setTimeout(() => setSendInfo(''), 4000)
    }
    const onDelivered = ({ room: rr, messageId, recipients }) => {
      if (rr !== room) return
      setSendInfo('Message delivered')
      clearTimeout(window.__adminInfoTimer)
      window.__adminInfoTimer = setTimeout(() => setSendInfo(''), 2000)
    }
    socket.on('chat:message', onMessage)
    socket.on('chat:typing', onTyping)
    socket.on('chat:read', onRead)
    socket.on('chat:undelivered', onUndelivered)
    socket.on('chat:delivered', onDelivered)
    return () => {
      socket.off('chat:message', onMessage)
      socket.off('chat:typing', onTyping)
      socket.off('chat:read', onRead)
      socket.off('chat:undelivered', onUndelivered)
      socket.off('chat:delivered', onDelivered)
    }
  }, [room, socket])

  // Handle AdminDashboard request to start a conversation with a specific user
  useEffect(() => {
    const run = async () => {
      if (!startUserId || !isValidObjectId(String(startUserId))) return
      const idx = conversations.findIndex((c) => String(c.userId) === String(startUserId))
      if (idx >= 0) {
        setActiveIndex(idx)
        const name = conversations[idx]?.name || 'User'
        if (ordersBannerTimerRef.current) clearTimeout(ordersBannerTimerRef.current)
        setOpenedFromOrdersName(name)
        ordersBannerTimerRef.current = setTimeout(() => setOpenedFromOrdersName(''), 4000)
      } else {
        const info = await getUserDisplay(startUserId)
        const next = [...conversations, { userId: startUserId, name: info.name }]
        setConversations(next)
        setActiveIndex(next.length - 1)
        if (ordersBannerTimerRef.current) clearTimeout(ordersBannerTimerRef.current)
        setOpenedFromOrdersName(info.name)
        ordersBannerTimerRef.current = setTimeout(() => setOpenedFromOrdersName(''), 4000)
      }
      onConsumeStart && onConsumeStart()
    }
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startUserId])

  // conversations are auto-populated from server; manual add removed

  const [replyTo, setReplyTo] = useState(null)
  const [file, setFile] = useState(null)
  const [sendError, setSendError] = useState('')
  const [sendInfo, setSendInfo] = useState('')

  const send = async () => {
    if (!text.trim() || !room || !active) return
    setSendError('')
    try {
      let attachmentUrl = null
      if (file) {
        const fd = new FormData()
        fd.append('file', file)
        const up = await api.post('/upload/chat', fd)
        attachmentUrl = up.data?.url || null
      }
      const res = await api.post(`/chat/room/${room}`, { content: text, to: active.userId, replyTo: replyTo?._id || undefined, attachmentUrl })
      setMessages((prev) => [...prev, res.data])
      setText('')
      setReplyTo(null)
      setFile(null)
      if (Array.isArray(res.data?.__recipients) && res.data.__recipients.length === 0) {
        setSendInfo('Buyer is offline. Message will deliver when they join.')
        clearTimeout(window.__adminInfoTimer)
        window.__adminInfoTimer = setTimeout(() => setSendInfo(''), 4000)
      } else {
        setSendInfo('Message sent')
        clearTimeout(window.__adminInfoTimer)
        window.__adminInfoTimer = setTimeout(() => setSendInfo(''), 2000)
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to send message'
      setSendError(msg)
      // auto-dismiss after a short delay
      clearTimeout(window.__adminSendErrTimer)
      window.__adminSendErrTimer = setTimeout(() => setSendError(''), 4000)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const onChangeText = (e) => {
    setText(e.target.value)
    if (room) socket.emit('chat:typing', { room, userId: user?._id || user?.id })
  }

  return (
    <div className="grid md:grid-cols-3 h-[70vh] rounded-2xl border bg-white overflow-hidden shadow-sm">
      {/* Sidebar */}
        <aside className="md:col-span-1 border-r bg-neutral-50 p-4 flex flex-col">
          <h3 className="text-lg font-semibold">Inbox</h3>
        <div className="mt-2 text-xs text-gray-600">Recent conversations auto-loaded.</div>

        <ul className="mt-4 space-y-2 flex-1 overflow-y-auto" role="list">
          {conversations.map((c, i) => (
            <li key={`${c.userId}-${i}`}>
              <button
                className={`w-full text-left px-3 py-2 rounded ${activeIndex === i ? 'bg-neutral-100 text-black border border-neutral-300' : 'hover:bg-neutral-100'}`}
                onClick={() => setActiveIndex(i)}
              >
                <span className="font-medium">{c.name}</span>
                <div className="text-xs text-gray-500">Direct chat</div>
              </button>
            </li>
          ))}
          {conversations.length === 0 && (
            <li className="text-sm text-gray-600">Add a user to start chatting.</li>
          )}
        </ul>
      </aside>

      {/* Chat area */}
      <div className="md:col-span-2 flex flex-col">
        {/* Header */}
        <div className="border-b p-3 flex items-center justify-between">
          <div>
            <div className="font-semibold">{active ? active.name : 'No conversation selected'}</div>
            {active && openedFromOrdersName && (
              <div className="text-xs text-neutral-900">Opened from Orders · {openedFromOrdersName}</div>
            )}
            {active && typing && <div className="text-xs text-neutral-900">typing…</div>}
            {active && room && (
              <RoomStats room={room} />
            )}
          </div>
        </div>

        {/* Messages */}
        <div ref={logRef} className="flex-1 overflow-y-auto p-4 space-y-2" role="log" aria-live="polite">
          {messages.map((m) => {
            const selfId = String(user?._id || user?.id)
            const isMine = String(m.from) === selfId
            const time = m.createdAt ? new Date(m.createdAt).toLocaleTimeString() : ''
            return (
              <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] rounded-2xl px-3 py-2 shadow ${isMine ? 'bg-black text-white' : 'bg-neutral-100'}`}>
                  {/* Reply button */}
                  <div className="text-[10px] mb-1">
                    <button className={`${isMine ? 'text-white/70' : 'text-gray-500'} hover:underline`} onClick={() => setReplyTo(m)}>Reply</button>
                  </div>
                  {!isMine && <BubbleName userId={m.from} />}
                  {m.replyTo && (
                    <div className={`text-xs mb-1 ${isMine ? 'text-white/80' : 'text-gray-600'}`}>Reply: {m.replyTo?.content?.slice(0, 80)}</div>
                  )}
                  {m.attachmentUrl && (
                    <img src={m.attachmentUrl} alt="attachment" className="max-h-48 rounded mb-1" />
                  )}
                  <div>{m.content}</div>
                  <div className={`mt-1 text-[10px] flex items-center gap-2 ${isMine ? 'text-white/70' : 'text-gray-500'}`}>
                    <span>{time}</span>
                    {isMine && (
                      <span>
                        {m.readAt ? '✓✓' : (m.deliveredAt ? '✓✓' : '✓')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          {active && messages.length === 0 && (
            <div className="text-sm text-gray-600">No messages yet. Say hello!</div>
          )}
        </div>

        {/* Composer */}
            <div className="border-t p-3 flex gap-2">
          {sendInfo && (
            <div className="text-xs text-neutral-900 px-2 py-1 border border-neutral-300 rounded bg-neutral-100">{sendInfo}</div>
          )}
          {sendError && (
            <div className="text-xs text-red-600 px-2 py-1 border border-red-200 rounded bg-red-50">{sendError}</div>
          )}
          {replyTo && (
            <div className="text-xs text-gray-600 px-2 py-1 border rounded">Replying to: {replyTo.content?.slice(0,80)} <button className="ml-2 text-black" onClick={() => setReplyTo(null)}>Cancel</button></div>
          )}
          <textarea className="border rounded px-3 py-2 flex-1 h-10 resize-none focus:outline-none focus:ring-2 focus:ring-black" value={text} onChange={onChangeText} onKeyDown={onKeyDown} placeholder={active ? `Message ${active.name}` : 'Select a conversation to start'} />
          <input type="file" className="border rounded px-2 py-2" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button className="bg-black hover:bg-neutral-900 text-white rounded px-4 py-2" onClick={send} disabled={!active}>Send</button>
        </div>
      </div>
    </div>
  )
}

function RoomStats({ room }) {
  const [stats, setStats] = useState({ averageResponseMs: 0, pendingDeliveries: 0 })
  useEffect(() => {
    let mounted = true
    api.get(`/chat/room/${room}/stats`).then((res) => {
      if (mounted) setStats(res.data || { averageResponseMs: 0, pendingDeliveries: 0 })
    }).catch(() => {})
    return () => { mounted = false }
  }, [room])
  const mins = stats.averageResponseMs ? Math.round(stats.averageResponseMs / 60000) : 0
  const secs = stats.averageResponseMs ? Math.round((stats.averageResponseMs % 60000) / 1000) : 0
  return (
    <div className="text-[10px] text-gray-600 mt-1">Avg response: {mins}m {secs}s · Pending: {stats.pendingDeliveries}</div>
  )
}

function BubbleName({ userId }) {
  const [display, setDisplay] = useState({ name: 'User' })
  useEffect(() => { getUserDisplay(String(userId)).then(setDisplay) }, [userId])
  return <div className="text-xs font-semibold text-gray-700 mb-1">{display.name}</div>
}