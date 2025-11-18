import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 text-white animate-fadeIn">
      <img
        src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1600&auto=format&fit=crop"
        alt="High-fashion runway"
        className="absolute inset-0 w-full h-full object-cover opacity-20"
      />
      <div className="relative z-10 px-6 py-20 md:px-12 md:py-32">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-neutral-300">
            <span className="h-2 w-2 rounded-full bg-accent-400"></span>
            Curated drops • Limited stock
          </p>
          <h1 className="mt-4 text-4xl md:text-6xl font-extrabold leading-tight font-heading">
            Discover luxury threads
          </h1>
          <p className="mt-6 text-neutral-200 md:text-xl max-w-xl">
            Bid live on exclusive pieces, or buy now with fast delivery. Real-time updates, verified sellers, and an elevated shopping experience.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link to="/products" className="px-6 py-3 rounded-full bg-brand-600 hover:bg-brand-700 text-sm font-semibold shadow-lg transition">
              Explore Collection
            </Link>
            <Link to="/chat" className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-sm font-semibold transition">
              Live Chat
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}