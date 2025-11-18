const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const router = express.Router();

// Buy Now with custom delivery date
router.post('/buy-now/:productId', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  const { deliveryDate, deliverySlot, deliveryNote } = req.body;
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const order = await Order.create({
    product: product._id,
    user: req.user._id,
    price: product.price,
    deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
    deliverySlot: deliverySlot || undefined,
    deliveryNote: deliveryNote || undefined,
    status: 'pending',
    type: 'buy-now',
  });
  res.status(201).json(order);
});

// Checkout: attach shipping address and payment method
router.post('/:orderId/checkout', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  if (!mongoose.Types.ObjectId.isValid(String(req.params.orderId))) {
    return res.status(400).json({ message: 'Invalid order id' });
  }
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { shippingAddress, paymentMethod } = req.body || {};
  order.shippingAddress = shippingAddress || order.shippingAddress;
  order.paymentMethod = paymentMethod || order.paymentMethod || 'cod';
  // Mark as sold after checkout for COD; delivery will update later
  order.status = 'sold';
  await order.save();
  res.json(order);
});

// Admin view orders
router.get('/', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const orders = await Order.find().populate('product user').sort({ createdAt: -1 });
  res.json(orders);
});

// Get single order (owner or admin)
router.get('/:orderId', async (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Login required' });
  if (!mongoose.Types.ObjectId.isValid(String(req.params.orderId))) {
    return res.status(400).json({ message: 'Invalid order id' });
  }
  const order = await Order.findById(req.params.orderId).populate('product user');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (String(order.user._id || order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json(order);
});

// Admin update order status
router.put('/:orderId/status', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const { status } = req.body; // sold/pending/delivered
  const order = await Order.findByIdAndUpdate(req.params.orderId, { status }, { new: true });
  res.json(order);
});

module.exports = router;