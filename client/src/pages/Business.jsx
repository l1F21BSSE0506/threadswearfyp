import OmerDaraz from '../assets/Omer_Daraz.png'
import mansour from '../assets/mansour.jpeg'
import sehrish from '../assets/sehrish.jpeg'
import { useNavigate } from 'react-router-dom'

export default function Business() {
  const navigate = useNavigate()
  return (
    <div className="bg-neutral-50 text-neutral-900">
      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div className="rounded-3xl bg-gradient-to-r from-black via-neutral-900 to-neutral-800 text-white p-8 md:p-12 shadow-xl">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-brand-500" />
              <span className="text-xs uppercase tracking-widest text-white/70">Explore Business</span>
            </div>
            <h1 className="mt-4 text-4xl md:text-6xl font-extrabold tracking-tight">Western Imports & Online Flea Market</h1>
            <p className="mt-4 text-lg md:text-xl text-white/80 max-w-3xl">Curated minimalist fashion with live bidding and transparent listings. A simple way to buy and sell quality pieces across Pakistan.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button onClick={() => navigate('/', { state: { target: 'products' } })} className="px-5 py-3 rounded-full bg-white text-black hover:bg-white/90 text-sm font-semibold shadow">Browse Products</button>
              <button onClick={() => navigate('/', { state: { target: 'home' } })} className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur text-sm font-semibold">Back to Home</button>
            </div>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-white/5 p-6">
                <p className="text-sm text-white/70">Category</p>
                <p className="mt-2 text-xl font-semibold">Western Imported</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-6">
                <p className="text-sm text-white/70">Marketplace</p>
                <p className="mt-2 text-xl font-semibold">Online Flea Market</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-6">
                <p className="text-sm text-white/70">Bidding</p>
                <p className="mt-2 text-xl font-semibold">Live & Transparent</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold">What We Offer</h2>
            <p className="text-lg text-neutral-700">We select clean, minimalist pieces with focus on fit, fabric, and timeless design. Sellers list items with clear photos and details; buyers place live bids or purchase directly.</p>
            <p className="text-lg text-neutral-700">Everything is streamlined for mobile and desktop with modern UI/UX and reliable payments and notifications.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="rounded-2xl border bg-white p-6">
              <p className="font-semibold">Curated Imports</p>
              <p className="mt-2 text-sm text-neutral-600">Quality-first selection with verified sources.</p>
            </div>
            <div className="rounded-2xl border bg-white p-6">
              <p className="font-semibold">Flea Market</p>
              <p className="mt-2 text-sm text-neutral-600">Pre-loved items with fair pricing.</p>
            </div>
            <div className="rounded-2xl border bg-white p-6">
              <p className="font-semibold">Live Bidding</p>
              <p className="mt-2 text-sm text-neutral-600">Realtime bids with transparent timelines.</p>
            </div>
            <div className="rounded-2xl border bg-white p-6">
              <p className="font-semibold">Trusted Sellers</p>
              <p className="mt-2 text-sm text-neutral-600">Ratings and moderation for safety.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="text-3xl font-bold">Our Team</h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <figure className="bg-white rounded-2xl shadow border overflow-hidden flex flex-col">
            <div className="w-full h-80 flex items-center justify-center bg-neutral-100">
              <img src={OmerDaraz} alt="Omer Daraz" className="max-h-full max-w-full object-contain" />
            </div>
            <figcaption className="p-4 text-sm">
              <p className="font-semibold">Omer Daraz</p>
              <p className="text-neutral-600">Frontend Developer</p>
            </figcaption>
          </figure>
          <figure className="bg-white rounded-2xl shadow border overflow-hidden flex flex-col">
            <div className="w-full h-80 flex items-center justify-center bg-neutral-100">
              <img src={mansour} alt="Mansour" className="max-h-full max-w-full object-contain" />
            </div>
            <figcaption className="p-4 text-sm">
              <p className="font-semibold">Mansour</p>
              <p className="text-neutral-600">UI/UX Designer</p>
            </figcaption>
          </figure>
          <figure className="bg-white rounded-2xl shadow border overflow-hidden flex flex-col">
            <div className="w-full h-80 flex items-center justify-center bg-neutral-100">
              <img src={sehrish} alt="Sehrish" className="max-h-full max-w-full object-contain" />
            </div>
            <figcaption className="p-4 text-sm">
              <p className="font-semibold">Sehrish</p>
              <p className="text-neutral-600">Backend Developer</p>
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  )
}