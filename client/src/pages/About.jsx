export default function About() {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-2xl bg-black text-white">
        <img
          src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1600&q=80&sat=-100"
          alt="Threads.wear monochrome fashion"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="relative z-10 px-6 py-16 md:px-10 md:py-20">
          <h1 className="text-3xl md:text-5xl font-extrabold font-heading tracking-tight">About threads.wear</h1>
          <p className="mt-4 max-w-3xl text-white/80 md:text-lg">
            A black & white take on western fashion. Discover curated pieces, bid live, and shop instantly — all with clean, minimalist style.
          </p>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-8 items-center">
        <div className="grid grid-cols-2 gap-3">
          {[
            'Business Wear',
            'Casual Denim',
            'Formal Attire',
            'Smart Casual',
          ].map((label, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-white/20 bg-black">
              <img
                src={`https://placehold.co/600x400/000000/FFFFFF?text=${encodeURIComponent(label)}`}
                alt={label}
                className="w-full h-40 object-cover filter grayscale"
              />
            </div>
          ))}
        </div>
        <div className="space-y-4 text-white">
          <h2 className="text-2xl font-bold font-heading">Our mission</h2>
          <p className="text-white/70">
            Authentic pieces, fair pricing, and a delightful experience — now in a monochrome aesthetic. Real-time bidding and trusted sellers make shopping transparent and fun.
          </p>
          <ul className="space-y-2 text-white/80">
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white/70"></span> Live bidding with instant updates</li>
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white/70"></span> Buy-now with flexible delivery dates</li>
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white/70"></span> Chat to coordinate and build trust</li>
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-white/20 bg-black p-8 text-white">
        <h3 className="text-xl font-semibold">Contact</h3>
        <p className="mt-2 text-white/70">Have questions or feedback? We’d love to hear from you.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="mailto:support@threadswear.pk" className="px-4 py-2 rounded-full bg-white text-black hover:bg-white/80">Email Support</a>
          <a href="/chat" className="px-4 py-2 rounded-full border border-white/40 text-white hover:bg-white/10">Open Live Chat</a>
        </div>
      </section>
    </div>
  )
}