/**
 * Vercel serverless function: enquiry form -> SMTP email.
 * Same behaviour as server/php/send-mail.php (validation, honeypot, lead email
 * to info@spacez.in + DigitalNock copy, no visitor auto-reply).
 *
 * Set these in Vercel > Project > Settings > Environment Variables:
 *   SMTP_HOST    smtp.hostinger.com
 *   SMTP_PORT    465
 *   SMTP_SECURE  true            (true for 465, false for 587)
 *   SMTP_USER    leads@yourdomain.com
 *   SMTP_PASS    mailbox password
 *   MAIL_FROM    leads@yourdomain.com        (optional, defaults to SMTP_USER)
 *   MAIL_TO      info@spacez.in              (comma-separated for several)
 *   MAIL_CC      copy@digitalnock...         (optional, comma-separated)
 */
import nodemailer from 'nodemailer'

const SOURCE_LABELS = {
  hero: 'Hero form', popup: 'Popup', brochure: 'Brochure download', floorplan: 'Floor plans',
  sitevisit: 'Site visit booking', contact: 'Contact form', unit: 'Unit finder',
}
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']

// light per-instance rate limit (serverless instances are short-lived)
const hits = new Map()

const clean = (v, max = 200) =>
  String(typeof v === 'string' || typeof v === 'number' ? v : '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, max)
    .trim()
const oneLine = (v) => v.replace(/[\r\n]+/g, ' ').trim()
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Use the form on the website to send an enquiry.' })
  }

  let data = req.body
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { data = {} }
  }
  data = data || {}

  if (data.website) return res.status(200).json({ ok: true }) // honeypot

  const lead = {
    name: oneLine(clean(data.name, 80)),
    phone: clean(data.phone, 20).replace(/[^\d+]/g, ''),
    email: oneLine(clean(data.email, 120)),
    configuration: oneLine(clean(data.configuration, 60)),
    message: clean(data.message, 1500),
    source: oneLine(clean(data.source || 'website', 30)),
    page: oneLine(clean(data.page, 300)),
  }
  const utm = {}
  UTM_KEYS.forEach((k) => { if (data[k]) utm[k] = oneLine(clean(data[k], 150)) })

  const errors = []
  if (lead.name.length < 2) errors.push('Enter your name.')
  if (!/^(?:\+?91)?[6-9]\d{9}$/.test(lead.phone)) errors.push('Enter a valid 10-digit mobile number.')
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) errors.push('Enter a valid email address or leave it blank.')
  if (!data.consent) errors.push('Tick the consent box so the team can contact you.')
  if (errors.length) return res.status(422).json({ ok: false, message: errors.join(' ') })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => t > now - 600000)
  if (recent.length >= 6) {
    return res.status(429).json({ ok: false, message: 'Too many enquiries from this connection. Please try again in a few minutes.' })
  }
  hits.set(ip, [...recent, now])

  const sourceLabel = SOURCE_LABELS[lead.source] || lead.source
  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
  const rows = {
    Name: lead.name,
    Mobile: lead.phone,
    Email: lead.email || '-',
    'Looking for': lead.configuration || '-',
    Message: lead.message || '-',
    Form: sourceLabel,
    Received: `${when} IST`,
    Page: lead.page || '-',
    ...Object.fromEntries(Object.entries(utm).map(([k, v]) => [k.toUpperCase(), v])),
  }
  const htmlRows = Object.entries(rows).map(([k, v]) =>
    `<tr><td style="padding:8px 12px;border-bottom:1px solid #e3e9e7;color:#4b5d61;width:130px;vertical-align:top">${esc(k)}</td>` +
    `<td style="padding:8px 12px;border-bottom:1px solid #e3e9e7;color:#1b2a2d">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')
  const html = `<!doctype html><html><body style="margin:0;background:#eef2ee;font-family:Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:6px;overflow:hidden">
<tr><td style="background:#123f48;padding:20px 24px;color:#e8d5a0;font-size:20px">Sri Nandana Paradise: new enquiry</td></tr>
<tr><td style="padding:16px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${htmlRows}</table></td></tr>
<tr><td style="padding:0 24px 24px"><a href="tel:${esc(lead.phone)}" style="display:inline-block;background:#c6a052;color:#0b2c33;padding:10px 18px;border-radius:4px;text-decoration:none;font-weight:bold">Call ${esc(lead.name)}</a></td></tr>
</table></td></tr></table></body></html>`
  const text = 'New enquiry for Sri Nandana Paradise\n\n' +
    Object.entries(rows).map(([k, v]) => `${(k + ':').padEnd(14)}${v}`).join('\n')

  const to = list(process.env.MAIL_TO || 'info@spacez.in')
  const cc = list(process.env.MAIL_CC)
  const user = process.env.SMTP_USER
  const isLocal = process.env.VERCEL_ENV === 'development'

  try {
    if (!user || !process.env.SMTP_PASS) throw new Error('SMTP_USER / SMTP_PASS environment variables are not set in Vercel')
    const port = Number(process.env.SMTP_PORT || 465)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.hostinger.com',
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
      auth: { user, pass: String(process.env.SMTP_PASS).replace(/\s+/g, '') },
    })
    await transporter.sendMail({
      from: { name: 'Sri Nandana Paradise Website', address: process.env.MAIL_FROM || user },
      to, cc: cc.length ? cc : undefined,
      replyTo: lead.email ? { name: lead.name, address: lead.email } : undefined,
      subject: `New enquiry: Sri Nandana Paradise - ${lead.name} (${sourceLabel})`,
      text, html,
    })
  } catch (e) {
    console.error('[SNP enquiry]', e.message)
    return res.status(500).json({
      ok: false,
      message: 'Your enquiry could not be sent right now.',
      ...(isLocal ? { debug: e.message } : {}),
    })
  }

  return res.status(200).json({ ok: true })
}
