// src/services/whatsappService.js
import fetch from 'node-fetch'

const PROVIDER = process.env.WHATSAPP_PROVIDER || 'meta'

export async function sendWhatsAppText({ to, text }) {
  if (PROVIDER === 'meta') {
    const token = process.env.WHATSAPP_TOKEN
    const phoneId = process.env.WHATSAPP_PHONE_ID
    const base = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v20.0'
    if (!token || !phoneId) {
      throw new Error('Falta configurar WHATSAPP_TOKEN o WHATSAPP_PHONE_ID')
    }

    const res = await fetch(`${base}/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text },
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      const msg = data?.error?.message || JSON.stringify(data)
      throw new Error(msg)
    }
    const id = data?.messages?.[0]?.id || null
    return { provider: 'meta', id, raw: data }
  }

  throw new Error('Proveedor WhatsApp no implementado')
}

// ✅ Alias para compatibilidad con otros imports:
export function sendWhatsapp(args) {
  // misma función, distinto nombre
  return sendWhatsAppText(args)
}

// opcional: default export por si alguien hace import default
export default { sendWhatsAppText, sendWhatsapp }
