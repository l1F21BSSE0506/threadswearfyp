const nodemailer = require('nodemailer')

let transporter = null
function getTransporter() {
  if (transporter) return transporter
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env
  if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  }
  return transporter
}

async function sendMail({ to, subject, text, html }) {
  const from = process.env.SMTP_FROM || 'no-reply@auction.local'
  const tx = getTransporter()
  if (!tx) {
    console.log('[MAIL:FALLBACK]', { to, subject, text })
    return { ok: false, reason: 'transporter_not_configured' }
  }
  const info = await tx.sendMail({ from, to, subject, text, html })
  return { ok: true, info }
}

module.exports = { sendMail }