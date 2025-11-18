const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: { type: String, required: true },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    room: { type: String },
    attachmentUrl: { type: String },
    deliveredAt: { type: Date },
    readAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', MessageSchema);