import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../lib/api'
import Hero from '../components/Hero.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductDetailOverlay from '../components/ProductDetailOverlay.jsx'

export default function Products({ filters: heroFilters = {} }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState(heroFilters.style || '')
  const [category, setCategory] = useState(heroFilters.occasion || '')
  const [minPrice, setMinPrice] = useState(heroFilters.minPrice || '')
  const [maxPrice, setMaxPrice] = useState(heroFilters.maxPrice || '')
  const [sort, setSort] = useState('newest')
  const [selectedId, setSelectedId] = useState(null)
  const searchRef = useRef(null)

  useEffect(() => {
    const params = {}
    if (search) params.search = search
    if (category) params.category = category
    if (minPrice) params.minPrice = minPrice
    if (maxPrice) params.maxPrice = maxPrice
    if (sort) params.sort = sort
    api.get('/products', { params })
      .then((res) => setProducts(res.data))
      .catch((e) => {
        setError(e?.response?.data?.message || 'Unable to load products. Please check server configuration.')
        setProducts([])
      })
      .finally(() => setLoading(false))
  }, [search, category, minPrice, maxPrice, sort, heroFilters])

  // Focus search when triggered from Navbar
  useEffect(() => {
    const handler = () => {
      try {
        searchRef.current?.focus()
      } catch {}
    }
    window.addEventListener('products:focusSearch', handler)
    return () => window.removeEventListener('products:focusSearch', handler)
  }, [])

  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="rounded-2xl border border-neutral-200 bg-white animate-pulse">
          <div className="w-full h-64 bg-neutral-100" />
          <div className="p-5 space-y-3">
            <div className="h-5 w-3/4 bg-neutral-100 rounded" />
            <div className="h-4 w-1/2 bg-neutral-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <>
      {/* Filter bar */}
      <div className="rounded-2xl border border-neutral-200 bg-white/80 backdrop-blur p-4 mb-8">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium" htmlFor="search">Search</label>
            <input ref={searchRef} id="search" className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="category">Category</label>
            <input id="category" className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., sneakers" />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="minPrice">Min Price</label>
            <input id="minPrice" type="number" className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="maxPrice">Max Price</label>
            <input id="maxPrice" type="number" className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="sort">Sort</label>
            <select id="sort" className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popularity">Popularity</option>
            </select>
          </div>
        </div>
      </div>


      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 mb-6">
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center bg-white">
          <p className="text-neutral-600">No products match your filters. Try adjusting them or add new products from the Admin Dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} onView={(id) => setSelectedId(id)} />
          ))}
        </div>
      )}

      {selectedId && (
        <ProductDetailOverlay id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </>
  )
}