function validateBid({ product, amount, now = new Date() }) {
  const bidAmount = Number(amount)
  if (!product) return { ok: false, message: 'Product not found' }
  if (!bidAmount || bidAmount <= 0) return { ok: false, message: 'Invalid bid amount' }
  if (product.biddingStatus === 'closed') return { ok: false, message: 'Auction is closed' }
  if (product.biddingEndAt && new Date(product.biddingEndAt) <= now) return { ok: false, message: 'Bidding time has ended' }
  const minInc = Number(product.minBidIncrement || 1)
  const currentBase = Math.max(Number(product.highestBid || 0), Number(product.price || 0))
  const requiredMin = currentBase + minInc
  if (bidAmount < requiredMin) return { ok: false, message: `Bid too low. Minimum next bid is Rs. ${requiredMin}`, requiredMin }
  return { ok: true, requiredMin }
}

module.exports = { validateBid }