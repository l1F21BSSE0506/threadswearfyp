const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    price: { type: Number, required: true },
    deliveryDate: { type: Date },
    deliverySlot: { type: String },
    deliveryNote: { type: String },
    shippingAddress: {
      name: { type: String },
      phone: { type: String },
      addressLine1: { type: String },
      addressLine2: { type: String },
      city: { type: String },
      postalCode: { type: String },
    },
    paymentMethod: { type: String, enum: ['cod', 'card'], default: 'cod' },
    status: { type: String, enum: ['pending', 'sold', 'delivered'], default: 'pending' },
    type: { type: String, enum: ['buy-now', 'bid'], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);