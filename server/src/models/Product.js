const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true, index: true },
    category: { type: String, index: true },
    images: [{ type: String }],
    highestBid: { type: Number, default: 0 },
    // Auction configuration
    minBidIncrement: { type: Number, default: 1 },
    biddingEndAt: { type: Date },
    biddingStatus: { type: String, enum: ['active', 'closed'], default: 'active' },
    status: { type: String, enum: ['available', 'sold', 'pending', 'delivered'], default: 'available' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);