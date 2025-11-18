import { api } from './api'

const cache = new Map()

export async function getUserDisplay(userId) {
  if (!userId) return { name: 'User', avatar: null }
  if (cache.has(userId)) return cache.get(userId)
  try {
    const res = await api.get(`/users/${userId}`)
    const info = { name: res.data.name || 'User', avatar: res.data.avatar || null }
    cache.set(userId, info)
    return info
  } catch {
    const fallback = { name: 'User', avatar: null }
    cache.set(userId, fallback)
    return fallback
  }
}

export function primeUserDisplay(userId, info) {
  if (userId && info) cache.set(userId, info)
}