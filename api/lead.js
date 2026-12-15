module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' });
  }

  const token = (process.env.BOT_TOKEN || '').trim();
  const chatId = (process.env.CHAT_ID || '').trim();
  if (!token || !chatId) {
    console.error('[lead] Missing environment variables', {
      BOT_TOKEN: !token, CHAT_ID: !chatId
    });
    return res.status(500).json({ ok: false, error: 'CONFIG_MISSING' });
  }

  let data;
  try {
    data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ ok: false, error: 'INVALID_JSON' });
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.website) {
    return res.status(400).json({ ok: false, error: 'INVALID_LEAD' });
  }
  let phone = String(data.phone || '').replace(/\D/g, '');
  if (/^\d{9}$/.test(phone)) phone = '998' + phone;
  if (!/^998\d{9}$/.test(phone)) {
    return res.status(400).json({ ok: false, error: 'INVALID_PHONE' });
  }

  const val = (v) => typeof v === 'string' ? (v.trim().replace(/[\r\n]+/g, ' ').slice(0, 200) || '-') : '-';
  const text = [
    '🚀 TRAMPLIN | YANGI LID', '',
    `👤 Ismi: ${val(data.name)}`,
    `📞 Telefon: +${phone}`,
    `📍 Hudud: ${val(data.region)}`,
    `🎓 Format: ${val(data.format)}`,
    `💻 Daraja: ${val(data.level)}`, '',
    `🕐 Vaqt: ${new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}`
  ].join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(8000)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok !== true) {
      // Never log the token, chat ID, or customer information.
      console.error('[lead] Telegram rejected message', {
        status: response.status, error_code: result.error_code
      });
      return res.status(502).json({ ok: false, error: 'TELEGRAM_REJECTED' });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('[lead] Telegram request failed', { name: error.name });
    return res.status(502).json({ ok: false, error: 'TELEGRAM_UNAVAILABLE' });
  }
};
