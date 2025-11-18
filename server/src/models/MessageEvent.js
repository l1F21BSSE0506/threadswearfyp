const mongoose = require('mongoose');

const MessageEventSchema = new mongoose.Schema(
  {
    message: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', required: true },
    type: { type: String, enum: ['created', 'emitted', 'delivery_pending', 'delivery_confirmed', 'read', 'failed'], required: true },
    at: { type: Date, default: () => new Date() },
    meta: { type: Object },
  },
  { timestamps: false }
);

module.exports = mongoose.model('MessageEvent', MessageEventSchema);