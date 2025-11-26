export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" })
  }

  const { name, email, phone, message } = req.body

  // Validation
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Missing required fields" })
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!botToken || !chatId) {
    console.error("Missing Telegram configuration")
    return res.status(500).json({ error: "Server configuration error" })
  }

  // Format message for Telegram
  const telegramMessage = `
📩 <b>Новое сообщение с сайта Арентус</b>

👤 <b>Имя:</b> ${escapeHtml(name)}
📧 <b>Email:</b> ${escapeHtml(email)}
${phone ? `📱 <b>Телефон:</b> ${escapeHtml(phone)}\n` : ""}
💬 <b>Сообщение:</b>
${escapeHtml(message)}
  `.trim()

  try {
    // Send message via Telegram Bot API using GET request
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramMessage,
        parse_mode: "HTML",
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("Telegram API error:", errorData)
      return res.status(500).json({ error: "Failed to send message to Telegram" })
    }

    return res.status(200).json({ success: true, message: "Message sent successfully" })
  } catch (error) {
    console.error("Error sending Telegram message:", error)
    return res.status(500).json({ error: "Internal server error" })
  }
}

// Helper function to escape HTML
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}
