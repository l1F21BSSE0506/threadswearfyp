export default function Contact() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Contact Us</h1>
        <p className="text-gray-700">Have questions or feedback? Send us a message and we’ll get back to you.</p>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="text-sm">Email: support@threadswear.pk</p>
          <p className="text-sm">Phone: +92-300-0000000</p>
          <p className="text-sm">Hours: Mon–Fri, 9am–6pm PKT</p>
        </div>
      </section>
      <form className="rounded-2xl border border-gray-200 bg-white p-6 space-y-3" aria-label="Contact form">
        <div>
          <label htmlFor="name" className="block text-sm font-medium">Name</label>
          <input id="name" name="name" type="text" className="mt-1 w-full border rounded px-3 py-2" placeholder="Your name" />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" className="mt-1 w-full border rounded px-3 py-2" placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="message" className="block text-sm font-medium">Message</label>
          <textarea id="message" name="message" className="mt-1 w-full border rounded px-3 py-2" rows="5" placeholder="How can we help?" />
        </div>
        <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white rounded px-4 py-2">Send</button>
      </form>
    </div>
  )
}