import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import { io } from 'socket.io-client'
import { getUserDisplay } from '../lib/userCache'

export default function Chat() {
  const { user, loginWithGoogle } = useAuth()
  const [room, setRoom] = useState('')
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState([]) // array of userIds typing in this room
  const [replyTo, setReplyTo] = useState(null)
  const [file, setFile] = useState(null)
  const [sendError, setSendError] = useState('')
  const [sendInfo, setSendInfo] = useState('')

  const socket = useMemo(() => io(api.defaults.baseURL, { withCredentials: true }), [])

  useEffect(() => {
    if (user) {
      const uid = String(user?._id || user?.id)
      const r = `user:${uid}:admin`
      setRoom(r)
      api.get(`/chat/room/${r}`).then((res) => setMessages(res.data)).then(() => {
        api.post(`/chat/room/${r}/read`).catch(() => {})
      })
      socket.emit('join:room', { room: r, userId: uid })
      socket.on('chat:message', async (msg) => {
        if (msg.room === r) setMessages((prev) => [...prev, msg])
        // Prime name cache
        if (msg?.from) getUserDisplay(String(msg.from))
        if (msg?.to) getUserDisplay(String(msg.to))
      })
      socket.on('chat:undelivered', ({ room: rr, messageId }) => {
        if (rr !== r) return
        setSendInfo('Recipient is offline. Message will deliver when they join.')
        clearTimeout(window.__buyerInfoTimer)
        window.__buyerInfoTimer = setTimeout(() => setSendInfo(''), 4000)
      })
      socket.on('chat:delivered', ({ room: rr, messageId, recipients }) => {
        if (rr !== r) return
        setSendInfo('Message delivered')
        clearTimeout(window.__buyerInfoTimer)
        window.__buyerInfoTimer = setTimeout(() => setSendInfo(''), 2000)
      })
      socket.on('chat:typing', async ({ room: rr, userId }) => {
        if (rr !== r || !userId || String(userId) === uid) return
        // add userId to typing list with timeout removal
        setTyping((prev) => (prev.includes(userId) ? prev : [...prev, userId]))
        const key = `typing-${userId}`
        clearTimeout(window[key])
        window[key] = setTimeout(() => {
          setTyping((prev) => prev.filter((id) => id !== userId))
        }, 1500)
      })
      socket.on('chat:read', ({ room: rr, userId }) => {
        if (rr !== r || !userId || String(userId) === uid) return
        // mark my messages as read locally
        setMessages((prev) => prev.map((m) => {
          if (String(m.from) === uid) return { ...m, readAt: m.readAt || new Date().toISOString() }
          return m
        }))
      })
    }
    return () => socket.disconnect()
  }, [user, socket])

  const send = async () => {
    if (!text.trim() || !room) return
    setSendError('')
    setSendInfo('')
    try {
      let attachmentUrl = null
      if (file) {
        const fd = new FormData()
        fd.append('file', file)
        const up = await api.post('/upload/chat', fd)
        attachmentUrl = up.data?.url || null
      }
      const res = await api.post(`/chat/room/${room}`, { content: text, to: null, replyTo: replyTo?._id || undefined, attachmentUrl })
      setMessages((prev) => [...prev, res.data])
      setText('')
      setReplyTo(null)
      setFile(null)
      if (Array.isArray(res.data?.__recipients) && res.data.__recipients.length === 0) {
        setSendInfo('Recipient is offline. Message will deliver when they join.')
        clearTimeout(window.__buyerInfoTimer)
        window.__buyerInfoTimer = setTimeout(() => setSendInfo(''), 4000)
      } else {
        setSendInfo('Message sent')
        clearTimeout(window.__buyerInfoTimer)
        window.__buyerInfoTimer = setTimeout(() => setSendInfo(''), 2000)
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to send message'
      setSendError(msg)
      clearTimeout(window.__buyerErrTimer)
      window.__buyerErrTimer = setTimeout(() => setSendError(''), 4000)
    }
  }

  const onChangeText = (e) => {
    const v = e.target.value
    setText(v)
    if (room) {
      const uid = String(user?._id || user?.id)
      socket.emit('chat:typing', { room, userId: uid })
    }
  }

  if (!user) {
    return (
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent-900 via-accent-700 to-brand-700 text-white">
        <div className="relative z-10 px-6 py-16 md:px-10 md:py-24 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold">Live Chat</h1>
          <p className="mt-4 text-white/90 md:text-lg">Sign in to coordinate orders, bids, and delivery details in real time.</p>
          <button className="mt-8 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-sm font-semibold" onClick={loginWithGoogle} aria-label="Sign in to chat">Sign in with Google</button>
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border bg-white overflow-hidden" aria-label="Chat interface">
      <div className="grid md:grid-cols-3 h-[70vh]">
        {/* Sidebar */}
        <aside className="md:col-span-1 border-r bg-neutral-50 p-4">
          <h2 className="text-lg font-semibold">Conversations</h2>
          <ul className="mt-3 space-y-2" role="list">
            <li className="flex items-center gap-2 px-3 py-2 rounded bg-brand-50 text-brand-700 border border-brand-200">Admin Support</li>
          </ul>
        </aside>

        {/* Messages */}
        <div className="md:col-span-2 flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-2" role="log" aria-live="polite">
            {messages.map((m) => {
              const uid = String(user?._id || user?.id)
              const isMe = String(m.from) === uid
              const time = m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
              return (
                <div key={m._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-sm rounded-2xl px-3 py-2 shadow ${isMe ? 'bg-brand-600 text-white' : 'bg-neutral-100'}`}>
                    {/* Reply button */}
                    <div className="text-[10px] mb-1">
                      <button className={`${isMe ? 'text-white/70' : 'text-gray-500'} hover:underline`} onClick={() => setReplyTo(m)}>Reply</button>
                    </div>
                    {!isMe && <BubbleName userId={m.from} />}
                    {m.replyTo && (
                      <div className={`text-xs mb-1 ${isMe ? 'text-white/80' : 'text-gray-600'}`}>Reply: {m.replyTo?.content?.slice(0, 80)}</div>
                    )}
                    {m.attachmentUrl && (
                      <img src={m.attachmentUrl} alt="attachment" className="max-h-48 rounded mb-1" />
                    )}
                    <div>{m.content}</div>
                    <div className={`mt-1 text-[10px] flex items-center gap-2 ${isMe ? 'text-white/70' : 'text-gray-500'}`}>
                      <span>{time}</span>
                      {isMe && (
                        <span>
                          {m.readAt ? '✓✓' : (m.deliveredAt ? '✓✓' : '✓')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            {typing.length > 0 && (
              <TypingIndicator ids={typing} />
            )}
          </div>
          <div className="border-t p-3 flex gap-2">
            {sendInfo && (
              <div className="text-xs text-brand-700 px-2 py-1 border border-brand-200 rounded bg-brand-50">{sendInfo}</div>
            )}
            {sendError && (
              <div className="text-xs text-red-600 px-2 py-1 border border-red-200 rounded bg-red-50">{sendError}</div>
            )}
            {replyTo && (
              <div className="text-xs text-gray-600 px-2 py-1 border rounded">Replying to: {replyTo.content?.slice(0,80)} <button className="ml-2 text-brand-700" onClick={() => setReplyTo(null)}>Cancel</button></div>
            )}
            <input className="border rounded px-3 py-2 flex-1" value={text} onChange={onChangeText} placeholder="Type a message" aria-label="Message input" />
            <input type="file" className="border rounded px-2 py-2" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <button className="bg-brand-600 hover:bg-brand-700 text-white rounded px-4 py-2" onClick={send} aria-label="Send message">Send</button>
          </div>
        </div>
      </div>
    </section>
  )
}

function BubbleName({ userId }) {
  const [display, setDisplay] = useState({ name: 'User' })
  useEffect(() => { getUserDisplay(String(userId)).then(setDisplay) }, [userId])
  return <div className="text-xs font-semibold text-gray-700 mb-1">{display.name}</div>
}

function TypingIndicator({ ids }) {
  const [names, setNames] = useState([])
  useEffect(() => {
    let mounted = true
    Promise.all(ids.map((id) => getUserDisplay(String(id)))).then((infos) => {
      if (mounted) setNames(infos.map((i) => i.name))
    })
    return () => { mounted = false }
  }, [ids])
  return (
    <div className="text-xs text-gray-600 px-3 py-1">{names.join(', ')} typing…</div>
  )
}