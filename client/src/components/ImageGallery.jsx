import { useState } from 'react'

export default function ImageGallery({ images = [], title }) {
  const validImages = Array.isArray(images) && images.length > 0 ? images : [
    'https://images.unsplash.com/photo-1520975682035-0f55d06f7f5e?q=80&w=1200&auto=format&fit=crop',
  ]
  const [active, setActive] = useState(0)

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-white">
        <img
          src={validImages[active]}
          alt={title}
          className="w-full h-80 md:h-[28rem] object-cover"
        />
      </div>
      {validImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {validImages.map((src, i) => (
            <button
              key={i}
              className={`relative overflow-hidden rounded-xl border ${active === i ? 'border-emerald-500' : 'border-gray-200'} bg-white`}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
            >
              <img src={src} alt={`${title} ${i + 1}`} className="w-full h-20 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}