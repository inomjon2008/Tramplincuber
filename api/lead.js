// Telegram API ga so'rov. Token hech qachon log yoki javobga chiqmaydi.
async function telegram(token, method, body) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000)
    });
    return await response.json();
  } catch (error) {
    return { ok: false, description: "TELEGRAM_UNAVAILABLE" };
  }
}

async function sendMessage(token, id, text) {
  let chat = id;
  let result = await telegram(token, "sendMessage", { chat_id: chat, text, parse_mode: "HTML" });

  // Guruh superguruhga aylangan bo'lsa, Telegram yangi ID ni aytadi
  const moved = result.parameters && result.parameters.migrate_to_chat_id;
  if (!result.ok && moved) {
    chat = moved;
    result = await telegram(token, "sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  }
  return result;
}

module.exports = async function (req, res) {
  const TOKEN = (process.env.BOT_TOKEN || "").trim();
  // Har birida vergul bilan bir nechta ID yozish mumkin: -100111,-100222
  const ids = (value) => String(value || "").split(/[\s,;]+/).filter(Boolean);
  const CHAT_IDS = ids(process.env.CHAT_ID);
  const GROUP_CHAT_IDS = ids(process.env.GROUP_CHAT_ID);

  // Diagnostika: /api/lead?check=1 — xabar yubormaydi, ID va tokenni ko'rsatmaydi
  if (req.method === "GET" && req.query && req.query.check === "1") {
    // Nomning faqat bir qismi ko'rinadi: "Tramplin lidlar" -> "Tra*** lid***"
    const mask = (name) => String(name || "").split(/\s+/)
      .map((word) => [...word].slice(0, 3).join("") + "***").join(" ");
    const look = async (id) => {
      const result = await telegram(TOKEN, "getChat", { chat_id: id });
      if (!result.ok) return { error: result.description || "xato" };
      const chat = result.result || {};
      const member = chat.type === "private" || !me.id
        ? null
        : await telegram(TOKEN, "getChatMember", { chat_id: id, user_id: me.id });
      // "yozmoqda..." belgisi: xabar qoldirmaydi, lekin yozish huquqini tekshiradi
      const action = await telegram(TOKEN, "sendChatAction", { chat_id: id, action: "typing" });
      return {
        canSend: action.ok ? true : action.description || false,
        type: chat.type,
        name: mask(chat.title || chat.first_name),
        bot: member ? (member.result || {}).status || member.description : undefined
      };
    };
    if (!TOKEN) return res.status(200).json({ error: "BOT_TOKEN yo'q" });
    const me = (await telegram(TOKEN, "getMe", {})).result || {};
    const [personal, group] = await Promise.all([
      Promise.all(CHAT_IDS.map(look)),
      Promise.all(GROUP_CHAT_IDS.map(look))
    ]);
    const same = CHAT_IDS.some((id) => GROUP_CHAT_IDS.includes(id));
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ bot: me.username, personal, group, same });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false });
  }

  // Bittasi sozlanmagan bo'lsa ham, ariza ikkinchisiga boradi
  if (!TOKEN || (!CHAT_IDS.length && !GROUP_CHAT_IDS.length)) {
    return res.status(500).json({
      ok: false,
      error: "CONFIG_MISSING"
    });
  }

  try {
    const data = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    if (data.website) {
      return res.status(400).json({ ok: false });
    }

    let phone = String(data.phone || "").replace(/\D/g, "");

    if (/^\d{9}$/.test(phone)) {
      phone = "998" + phone;
    }

    if (!/^998\d{9}$/.test(phone)) {
      return res.status(400).json({
        ok: false,
        error: "INVALID_PHONE"
      });
    }

    // Matnni tozalash va Telegram HTML uchun xavfsiz qilish
    const val = (v) => (String(v || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200) || "Ko'rsatilmagan")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const SOURCES = {
      hero: "Bosh sahifa",
      terminal: "Terminal bloki",
      program: "To'liq dasturni olish",
      calculator: "Bo'lib to'lash kalkulyatori",
      wizard: "Asosiy forma"
    };

    const LINE = "━━━━━━━━━━━━━━━";

    const text = [
      "🚀 <b>YANGI ARIZA</b>",
      "Tramplin | Kiberxavfsizlik kursi",
      LINE,
      `👤 <b>Ism:</b> ${val(data.name)}`,
      `📞 <b>Telefon:</b> +${phone}`,
      `📍 <b>Hudud:</b> ${val(data.region)}`,
      `🎓 <b>Format:</b> ${val(data.format)}`,
      `💻 <b>Daraja:</b> ${val(data.level)}`,
      LINE,
      `📝 <b>Forma:</b> ${val(SOURCES[data.source] || data.source)}`
    ].join("\n");

    // Shaxsiy Telegram va xodimlar guruhi
    const chatIds = [...new Set([...CHAT_IDS, ...GROUP_CHAT_IDS])];

    const results = await Promise.all(chatIds.map(async (id) => {
      const result = await sendMessage(TOKEN, id, text);
      if (!result.ok) {
        console.error("Telegram error", {
          destination: GROUP_CHAT_IDS.includes(id) ? "group" : "personal",
          reason: result.description
        });
      }
      return result.ok;
    }));

    const sent = results.filter(Boolean).length;

    return res.status(sent > 0 ? 200 : 502).json({
      ok: sent > 0,
      sent: sent,
      total: chatIds.length
    });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: "SERVER_ERROR"
    });
  }
};
