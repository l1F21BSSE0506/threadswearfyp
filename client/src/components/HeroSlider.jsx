import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const slides = [
  {
    image:
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=2000&q=80&sat=-100',
    alt: 'Threads.wear monochrome cover',
    h1: 'threads.wear',
    h2: 'Black & White Western Style',
    p: 'Curated pieces. Live bids. Clean design.'
  }
]

export default function HeroSlider({ onFilterChange }) {
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (isPaused) return
    if (slides.length <= 1) return
    const t = setTimeout(() => setCurrent((c) => (c + 1) % slides.length), 6000)
    return () => clearTimeout(t)
  }, [current, isPaused])

  const next = () => setCurrent((c) => (c + 1) % slides.length)
  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length)

  const slide = slides[current]

  return (
    <section
      className="relative h-screen w-full overflow-hidden bg-neutral-900"
      aria-roledescription="carousel"
      aria-label="Western fashion gallery"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background layers */}
      {slides.map((s, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden={i !== current}
        >
          <div
            aria-label={s.alt}
            className="w-full h-full bg-center bg-cover"
            style={{ backgroundImage: `url(${s.image})`, filter: 'grayscale(100%)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 h-full flex items-center justify-center text-center text-white px-6">
        <div className="max-w-3xl animate-fadeIn">
          <h1 className="font-heading text-5xl md:text-7xl font-extrabold tracking-tight drop-shadow-lg">
            {slide.h1}
          </h1>
          <h2 className="mt-4 text-2xl md:text-3xl font-semibold text-white/80 drop-shadow">
            {slide.h2}
          </h2>
          <p className="mt-4 text-lg md:text-xl max-w-xl mx-auto text-white/70 drop-shadow-sm">
            {slide.p}
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/business')}
              className="px-6 py-3 rounded-full bg-white text-black hover:bg-white/90 text-sm font-semibold shadow-lg transition"
              aria-label="Explore business styles"
            >
              Explore Business
            </button>
            <button
              onClick={() => onFilterChange({ style: 'Casual' })}
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-sm font-semibold transition"
              aria-label="Explore casual styles"
            >
              Explore Casual
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
          <button
            onClick={prev}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur transition"
            aria-label="Previous slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex gap-2" role="tablist" aria-label="Slide navigation">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition ${i === current ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'}`}
                aria-label={`Go to slide ${i + 1}`}
                role="tab"
                aria-selected={i === current}
              />
            ))}
          </div>

          <button
            onClick={next}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur transition"
            aria-label="Next slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {/* Scroll indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-bounce">
        <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  )
}