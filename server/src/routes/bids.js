const express = require('express');
const Bid = require('../models/Bid');
const Product = require('../models/Product');
const { validateBid } = require('../utils/validateBid');
const { sendMail } = require('../utils/mailer');
const Order = require('../models/Order');

const router = express.Router();

// Place a bid (atomic with min increment and deadline enforcement)
router.post('/:productId', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Login required' });
    const { amount } = req.body;
    const bidAmount = Number(amount);
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const now = new Date();
    const v = validateBid({ product, amount: bidAmount, now });
    if (!v.ok) return res.status(400).json({ message: v.message });
    const minInc = Number(product.minBidIncrement || 1);

    // Atomic update with concurrency-safe filter using $expr
    const updated = await Product.findOneAndUpdate(
      {
        _id: req.params.productId,
        biddingStatus: 'active',
        $or: [
          { biddingEndAt: { $exists: false } },
          { biddingEndAt: { $gt: now } },
        ],
        $expr: {
          $gte: [
            bidAmount,
            {
              $add: [
                { $cond: [ { $gt: ['$highestBid', '$price'] }, '$highestBid', '$price' ] },
                minInc
              ]
            }
          ]
        },
      },
      { $set: { highestBid: bidAmount } },
      { new: true }
    );

    if (!updated) {
      // Provide clearer reason by re-checking product state
      const fresh = await Product.findById(req.params.productId)
      const v2 = validateBid({ product: fresh, amount: bidAmount, now })
      if (!v2.ok) return res.status(400).json({ message: v2.message, requiredMin: v2.requiredMin })
      // If validation still passes but atomic update failed, a concurrent higher bid likely won
      return res.status(400).json({ message: 'Outbid: a higher bid was placed. Try a higher amount.' })
    }

    const bid = await Bid.create({ product: updated._id, user: req.user._id, amount: bidAmount });
    // Emit realtime update
    req.app.get('io').to(String(updated._id)).emit('bid:update', { productId: String(updated._id), highestBid: bidAmount, bid });
    res.status(201).json(bid);
  } catch (err) {
    console.error('Bid placement error:', err);
    res.status(500).json({ message: 'Failed to place bid' });
  }
});

// Admin list bids per product
router.get('/product/:productId', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const bids = await Bid.find({ product: req.params.productId })
    .populate('user', 'name email')
    .sort({ amount: -1 });
  res.json(bids);
});

// Admin update bid status
router.put('/:bidId/status', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const { status } = req.body; // accepted/rejected/pending
  const bid = await Bid.findByIdAndUpdate(req.params.bidId, { status }, { new: true }).populate('user product');
  // Notify buyer on accept/reject
  try {
    if (bid?.user?.email && (status === 'accepted' || status === 'rejected')) {
      const subject = status === 'accepted'
        ? `Your bid on ${bid.product?.title || 'the product'} was accepted`
        : `Your bid on ${bid.product?.title || 'the product'} was rejected`
      const text = status === 'accepted'
        ? `Good news! Your bid of Rs. ${bid.amount} was accepted. We will follow up with next steps.`
        : `We’re sorry, your bid of Rs. ${bid.amount} was not accepted.`
      await sendMail({ to: bid.user.email, subject, text })
    }
  } catch (err) {
    console.warn('Email notify failed:', err?.message)
  }
  res.json(bid);
});

// Admin: mark bid as sold, create order, close auction, and notify buyer
router.post('/:bidId/sell', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const bid = await Bid.findById(req.params.bidId).populate('user product');
  if (!bid) return res.status(404).json({ message: 'Bid not found' });
  const product = bid.product
  if (!product) return res.status(404).json({ message: 'Product not found for bid' });

  // Update bid status and product
  bid.status = 'accepted'
  await bid.save()
  const updatedProduct = await Product.findByIdAndUpdate(product._id, {
    status: 'sold',
    biddingStatus: 'closed',
    highestBid: Math.max(Number(product.highestBid || 0), Number(bid.amount || 0)),
  }, { new: true })

  // Create order at bid price
  const order = await Order.create({
    product: product._id,
    user: bid.user._id,
    price: Number(bid.amount),
    status: 'sold',
    type: 'bid',
  })

  // Notify buyer
  try {
    if (bid.user?.email) {
      await sendMail({
        to: bid.user.email,
        subject: `You won the auction for ${product.title}`,
        text: `Congratulations! Your bid of Rs. ${bid.amount} won. Your order has been created (#${order._id}).`,
      })
    }
  } catch (err) {
    console.warn('Email notify failed:', err?.message)
  }

  // Emit closure
  try {
    req.app.get('io').to(String(product._id)).emit('auction:closed', { productId: String(product._id), highestBid: Number(bid.amount) })
  } catch {}

  res.json({ bid, product: updatedProduct, order })
})

module.exports = router;