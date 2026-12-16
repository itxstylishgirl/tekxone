import { useEffect, useState } from 'react'

export default function BookingModal({ service, onClose }) {
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())
    const apiUrl = import.meta.env.VITE_BOOKING_API_URL?.replace(/\/+$/, '')
    if (!apiUrl) {
      setStatus('Direct email delivery is not configured. Please try again later.')
      return
    }

    setIsSubmitting(true)
    setStatus('Sending your booking request...')
    try {
      const response = await fetch(`${apiUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: values.clientName,
          email: values.email,
          phone: values.phone,
          company: values.company,
          budget: values.budget,
          description: values.description,
          service: service.title,
          category: service.category,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The booking could not be sent.')
      setStatus('Booking sent successfully. We’ll be in touch soon.')
    } catch (error) {
      setStatus(`Booking could not be sent: ${error.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        <span className="eyebrow">Let’s make it happen</span>
        <h2 id="booking-title">Book a service</h2>
        <p className="modal-intro">Tell us a little about your project and we’ll take it from here.</p>
        <form className="form-grid" onSubmit={submit}>
          <label>Full name<input name="clientName" autoComplete="name" required maxLength="120" /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" /></label>
          <label>Phone number (optional)<input name="phone" type="tel" autoComplete="tel" maxLength="40" /></label>
          <label>Company name<input name="company" autoComplete="organization" maxLength="120" /></label>
          <label>Selected service<input value={`${service.title} · ${service.category}`} readOnly /></label>
          <label>Estimated budget<select name="budget" defaultValue=""><option value="" disabled>Select a range</option><option>Under $2,500</option><option>$2,500–$10,000</option><option>$10,000–$25,000</option><option>$25,000+</option><option>Let’s discuss</option></select></label>
          <label className="field-full">Project description<textarea name="description" rows="4" required minLength="10" maxLength="3000" placeholder="What are you looking to build?" /></label>
          {status && <div className="form-message field-full" role="status"><p>{status}</p></div>}
          <button className="button button-primary field-full" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Send booking request'} <span>↗</span></button>
        </form>
      </section>
    </div>
  )
}
