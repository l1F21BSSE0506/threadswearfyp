import { useState } from 'react'

const styles = ['Business', 'Casual', 'Formal', 'Smart Casual', 'Trendy']
const occasions = ['Work', 'Weekend', 'Party', 'Wedding', 'Travel']
const colors = [
  { name: 'Black', hex: '#000000' },
  { name: 'Navy', hex: '#000080' },
  { name: 'Gray', hex: '#808080' },
  { name: 'Brown', hex: '#8B4513' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Beige', hex: '#F5DEB3' }
]
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export default function HeroFilterBar({ onFilterChange }) {
  const [filters, setFilters] = useState({
    style: '',
    occasion: '',
    color: '',
    size: '',
    minPrice: '',
    maxPrice: ''
  })

  const handle = (key, val) => {
    const next = { ...filters, [key]: val }
    setFilters(next)
    onFilterChange(next)
  }

  return (
    <div className="w-full bg-white/90 backdrop-blur border-t border-neutral-200 px-6 py-4">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Style */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Style</label>
            <select
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={filters.style}
              onChange={(e) => handle('style', e.target.value)}
              aria-label="Filter by style"
            >
              <option value="">All Styles</option>
              {styles.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Occasion */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Occasion</label>
            <select
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={filters.occasion}
              onChange={(e) => handle('occasion', e.target.value)}
              aria-label="Filter by occasion"
            >
              <option value="">All Occasions</option>
              {occasions.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          {/* Color swatches */}
          <div className="col-span-2 md:col-span-1">
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Color</label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by color">
              {colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => handle('color', c.name)}
                  className={`w-7 h-7 rounded-full border-2 ${filters.color === c.name ? 'border-brand-600 ring-2 ring-brand-300' : 'border-neutral-300'} transition`}
                  style={{ backgroundColor: c.hex }}
                  aria-label={`Select ${c.name}`}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Size */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Size</label>
            <select
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={filters.size}
              onChange={(e) => handle('size', e.target.value)}
              aria-label="Filter by size"
            >
              <option value="">All Sizes</option>
              {sizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Price range */}
          <div className="col-span-2 md:col-span-1">
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Price Range (Rs.)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={filters.minPrice}
                onChange={(e) => handle('minPrice', e.target.value)}
                aria-label="Minimum price"
              />
              <input
                type="number"
                placeholder="Max"
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={filters.maxPrice}
                onChange={(e) => handle('maxPrice', e.target.value)}
                aria-label="Maximum price"
              />
            </div>
          </div>
        </div>

        {/* Clear filters */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => {
              const cleared = { style: '', occasion: '', color: '', size: '', minPrice: '', maxPrice: '' }
              setFilters(cleared)
              onFilterChange(cleared)
            }}
            className="text-sm text-brand-700 hover:text-brand-900 underline"
            aria-label="Clear all filters"
          >
            Clear all
          </button>
        </div>
      </div>
    </div>
  )
}