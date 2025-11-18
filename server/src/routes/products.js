const express = require('express');
const Product = require('../models/Product');
const Bid = require('../models/Bid');

const router = express.Router();

// Simple in-memory cache for products queries
const cache = new Map(); // key -> { data, expires }
const TTL_MS = 30 * 1000; // 30 seconds

function cacheKey(query) {
  return JSON.stringify(query || {});
}

// List products with filters, sort, and caching
router.get('/', async (req, res) => {
  const { search, category, minPrice, maxPrice, sort } = req.query;
  const key = cacheKey(req.query);
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expires > now) {
    return res.json(hit.data);
  }

  const filter = {};
  if (search) filter.title = { $regex: search, $options: 'i' };
  if (category) filter.category = { $regex: `^${category}$`, $options: 'i' };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let sortSpec = { createdAt: -1 }; // default newest
  if (sort === 'price_asc') sortSpec = { price: 1 };
  else if (sort === 'price_desc') sortSpec = { price: -1 };
  else if (sort === 'popularity') sortSpec = { highestBid: -1 };

const products = await Product.find(filter).sort(sortSpec);
cache.set(key, { data: products, expires: now + TTL_MS });
res.json(products);
});

// Get product detail
router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });
  const bids = await Bid.find({ product: product._id }).sort({ amount: -1 });
  res.json({ product, bids });
});

// Admin create product
router.post('/', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const product = await Product.create(req.body);
  cache.clear();
  res.status(201).json(product);
});

// Admin update product
router.put('/:id', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  cache.clear();
  res.json(updated);
});

// Admin delete product
router.delete('/:id', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  await Product.findByIdAndDelete(req.params.id);
  cache.clear();
  res.json({ message: 'Deleted' });
});

// Admin: close auction for a product
router.put('/:id/auction/close', async (req, res) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const now = new Date();
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    { biddingStatus: 'closed', biddingEndAt: now },
    { new: true }
  );
  if (!updated) return res.status(404).json({ message: 'Not found' });
  cache.clear();
  // Notify clients that auction is closed
  req.app.get('io').to(String(updated._id)).emit('auction:closed', { productId: String(updated._id), closedAt: now.toISOString() });
  res.json(updated);
});

module.exports = router;