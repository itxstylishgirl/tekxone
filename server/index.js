import http from 'node:http'
import nodemailer from 'nodemailer'

const port = Number(process.env.PORT || 3000)
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const maxBodyBytes = 16 * 1024
const rateLimitWindowMs = 15 * 60 * 1000
const rateLimitMaxRequests = 5
const rateLimits = new Map()
const frontendOrigins = new Set(
  (process.env.FRONTEND_ORIGINS || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
)

const smtpHost = process.env.SMTP_HOST?.trim()
const smtpUser = process.env.SMTP_USER?.trim()
const smtpPassword = process.env.SMTP_PASSWORD?.trim()
const smtpPort = Number(process.env.SMTP_PORT || 587)
const bookingEmail = process.env.BOOKING_EMAIL_TO?.trim() || 'teamtekxoneaaaa@gmail.com'
if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error('SMTP_PORT must be a valid port number.')
}
if (!emailPattern.test(bookingEmail)) {
  throw new Error('BOOKING_EMAIL_TO must be a valid email address.')
}
const transporter = smtpHost && smtpUser && smtpPassword
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPassword },
    })
  : null

function respond(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(payload))
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = ''
    let exceededLimit = false
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      if (exceededLimit) return
      body += chunk
      if (Buffer.byteLength(body, 'utf8') > maxBodyBytes) {
        exceededLimit = true
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }))
      }
    })
    request.on('end', () => {
      if (exceededLimit) return
      try {
        resolve(JSON.parse(body))
      } catch {
        reject(Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }))
      }
    })
    request.on('error', reject)
  })
}

function getTextField(payload, name, maxLength, { required = true, minLength = 1 } = {}) {
  const value = payload[name]
  if (typeof value !== 'string') {
    if (!required && (value === undefined || value === null || value === '')) return ''
    throw Object.assign(new Error(`${name} must be text.`), { status: 400 })
  }

  const trimmed = value.trim()
  if (!required && !trimmed) return ''
  if (trimmed.length < minLength || trimmed.length > maxLength) {
    throw Object.assign(new Error(`${name} must be between ${minLength} and ${maxLength} characters.`), { status: 400 })
  }
  return trimmed
}

function isRateLimited(request) {
  const forwardedFor = request.headers['x-forwarded-for']
  const clientIp = typeof forwardedFor === 'string'
    ? forwardedFor.split(',').pop().trim()
    : request.socket.remoteAddress || 'unknown'
  const now = Date.now()
  const record = rateLimits.get(clientIp)

  if (!record || record.resetAt <= now) {
    if (rateLimits.size >= 2000) {
      for (const [ip, limit] of rateLimits) {
        if (limit.resetAt <= now) rateLimits.delete(ip)
      }
    }
    if (rateLimits.size >= 2000) return true
    rateLimits.set(clientIp, { count: 1, resetAt: now + rateLimitWindowMs })
    return false
  }

  record.count += 1
  return record.count > rateLimitMaxRequests
}

const server = http.createServer(async (request, response) => {
  const origin = request.headers.origin
  if (origin && !frontendOrigins.has(origin)) {
    request.resume()
    respond(response, 403, { error: 'This website is not allowed to use the booking service.' })
    return
  }

  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Vary', 'Origin')
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    })
    response.end()
    return
  }

  const path = new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname
  if (request.method === 'GET' && path === '/health') {
    respond(response, 200, { ok: true, emailConfigured: Boolean(transporter) })
    return
  }

  if (request.method !== 'POST' || path !== '/api/bookings') {
    request.resume()
    respond(response, 404, { error: 'Not found.' })
    return
  }

  if (isRateLimited(request)) {
    request.resume()
    respond(response, 429, { error: 'Too many booking requests. Please try again later.' })
    return
  }

  if (!transporter) {
    request.resume()
    respond(response, 503, { error: 'Booking email is not configured on the server yet.' })
    return
  }

  try {
    if (!request.headers['content-type']?.includes('application/json')) {
      request.resume()
      respond(response, 415, { error: 'Content-Type must be application/json.' })
      return
    }

    const payload = await readJson(request)
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw Object.assign(new Error('Request body must be a JSON object.'), { status: 400 })
    }

    const clientName = getTextField(payload, 'clientName', 120)
    const email = getTextField(payload, 'email', 254)
    const phone = getTextField(payload, 'phone', 40, { required: false })
    const company = getTextField(payload, 'company', 120, { required: false })
    const budget = getTextField(payload, 'budget', 40, { required: false })
    const description = getTextField(payload, 'description', 3000, { minLength: 10 })
    const service = getTextField(payload, 'service', 120)
    const category = getTextField(payload, 'category', 120)

    if (!emailPattern.test(email)) {
      respond(response, 400, { error: 'Please provide a valid email address.' })
      return
    }

    const text = [
      'A new service booking was submitted on tekxone.com.',
      '',
      `Service: ${service}`,
      `Category: ${category}`,
      `Name: ${clientName}`,
      `Email: ${email}`,
      phone && `Phone: ${phone}`,
      company && `Company: ${company}`,
      budget && `Estimated budget: ${budget}`,
      '',
      'Project description:',
      description,
    ].filter(Boolean).join('\n')

    await transporter.sendMail({
      from: process.env.SMTP_FROM?.trim() || smtpUser,
      to: bookingEmail,
      replyTo: email,
      subject: 'New service booking',
      text,
    })
    respond(response, 200, { ok: true })
  } catch (error) {
    if (error.status) {
      respond(response, error.status, { error: error.message })
      return
    }
    console.error('Booking email delivery failed:', error.message)
    respond(response, 502, { error: 'The email provider could not deliver this booking.' })
  }
})

server.listen(port, () => {
  console.log(`Booking API listening on port ${port}`)
})
