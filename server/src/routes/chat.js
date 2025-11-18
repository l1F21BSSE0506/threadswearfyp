const express = require('express');
const Message = require('../models/Message');
const MessageEvent = require('../models/MessageEvent');

const router = express.Router();

// Fetch chat history for a room (user-admin negotiation)
router.get('/room/:room', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  const messages = await Message
    .find({ room: req.params.room })
    .sort({ createdAt: 1 })
    .populate('replyTo');
  res.json(messages);
});

// Send a message (persist and emit)
router.post('/room/:room', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  const { content, to, attachmentUrl, replyTo } = req.body; // to = admin or specific user id
  let msg = await Message.create({ from: req.user._id, to, content, attachmentUrl, replyTo, room: req.params.room, deliveredAt: new Date() });
  await MessageEvent.create({ message: msg._id, type: 'created', meta: { room: req.params.room } });
  msg = await msg.populate('replyTo');
  const io = req.app.get('io');
  io.to(req.params.room).emit('chat:message', msg);
  // Delivery monitoring: estimate recipient presence
  const roomMembers = req.app.get('roomMembers') || new Map();
  const membership = roomMembers.get(String(req.params.room));
  const uniqueMembers = membership ? Array.from(membership.keys()) : [];
  const senderId = String(req.user._id);
  const recipients = uniqueMembers.filter((uid) => uid !== senderId);
  await MessageEvent.create({ message: msg._id, type: 'emitted', meta: { room: req.params.room, recipients } });
  if (recipients.length === 0) {
    await MessageEvent.create({ message: msg._id, type: 'delivery_pending', meta: { room: req.params.room } });
    io.to(req.params.room).emit('chat:undelivered', { room: req.params.room, messageId: String(msg._id) });
  } else {
    await MessageEvent.create({ message: msg._id, type: 'delivery_confirmed', meta: { room: req.params.room } });
    io.to(req.params.room).emit('chat:delivered', { room: req.params.room, messageId: String(msg._id), recipients });
  }
  // Return message with transient recipient info for client UX
  res.status(201).json({ ...msg.toObject(), __recipients: recipients });
});

// Mark messages in a room as read by current user
router.post('/room/:room/read', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  const updated = await Message.updateMany({ room: req.params.room, from: { $ne: req.user._id }, readAt: { $exists: false } }, { $set: { readAt: new Date() } });
  req.app.get('io').to(req.params.room).emit('chat:read', { room: req.params.room, userId: String(req.user._id) });
  // Log read events for audit
  try {
    const msgs = await Message.find({ room: req.params.room, from: { $ne: req.user._id }, readAt: { $exists: true } }).select('_id');
    for (const m of msgs) {
      await MessageEvent.create({ message: m._id, type: 'read', meta: { room: req.params.room, by: String(req.user._id) } });
    }
  } catch (e) {}
  res.json({ updated: updated.modifiedCount });
});

// Admin conversations: list distinct userIds from user:<id>:admin rooms
router.get('/inbox/conversations', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(401).json({ message: 'Admin required' });
  const messages = await Message.find({ room: { $regex: /^user:.+:admin$/ } }).sort({ createdAt: -1 }).limit(200);
  const seen = new Set();
  const list = [];
  for (const m of messages) {
    const parts = String(m.room).split(':');
    const uid = parts[1];
    if (uid && !seen.has(uid)) {
      seen.add(uid);
      list.push({ userId: uid, lastAt: m.createdAt, lastContent: m.content, lastAttachmentUrl: m.attachmentUrl });
    }
  }
  res.json(list);
});

// Conversation stats: average admin response time and pending deliveries for a room
router.get('/room/:room/stats', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  const msgs = await Message.find({ room: req.params.room }).sort({ createdAt: 1 });
  let totalMs = 0;
  let count = 0;
  for (let i = 1; i < msgs.length; i++) {
    const prev = msgs[i - 1];
    const cur = msgs[i];
    // response time counted when admin replies after a buyer message
    if (String(cur.to) === String(prev.from)) {
      const d = new Date(cur.createdAt).getTime() - new Date(prev.createdAt).getTime();
      if (d >= 0) { totalMs += d; count++; }
    }
  }
  const avgMs = count > 0 ? Math.round(totalMs / count) : 0;
  const pending = await MessageEvent.countDocuments({ type: 'delivery_pending', 'meta.room': String(req.params.room) });
  res.json({ averageResponseMs: avgMs, pendingDeliveries: pending });
});

module.exports = router;