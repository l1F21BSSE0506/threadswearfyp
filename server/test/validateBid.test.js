const { test } = require('node:test')
const assert = require('node:assert')
const { validateBid } = require('../src/utils/validateBid')

test('rejects closed auction', () => {
  const product = { biddingStatus: 'closed', highestBid: 100, minBidIncrement: 10 }
  const res = validateBid({ product, amount: 120 })
  assert.strictEqual(res.ok, false)
  assert.match(res.message, /closed/i)
})

test('rejects past end time', () => {
  const product = { biddingStatus: 'active', biddingEndAt: new Date(Date.now() - 1000), highestBid: 100, minBidIncrement: 10 }
  const res = validateBid({ product, amount: 120 })
  assert.strictEqual(res.ok, false)
  assert.match(res.message, /ended/i)
})

test('enforces min increment', () => {
  const product = { biddingStatus: 'active', highestBid: 100, minBidIncrement: 10 }
  const res = validateBid({ product, amount: 105 })
  assert.strictEqual(res.ok, false)
  assert.match(res.message, /Minimum next bid is Rs. 110/)
})

test('accepts valid next bid', () => {
  const product = { biddingStatus: 'active', highestBid: 100, minBidIncrement: 10 }
  const res = validateBid({ product, amount: 110 })
  assert.strictEqual(res.ok, true)
  assert.strictEqual(res.requiredMin, 110)
})