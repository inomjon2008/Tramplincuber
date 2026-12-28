
module.exports = async function (req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false });
  }

  const TOKEN = (process.env.BOT_TOKEN || "").trim();
  const CHAT_ID = (process.env.CHAT_ID || "").trim();
  const GROUP_CHAT_ID = (process.env.GROUP_CHAT_ID || "").trim();

  if (!TOKEN || !CHAT_ID || !GROUP_CHAT_ID) {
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
    const chatIds = [...new Set([
      CHAT_ID,
      GROUP_CHAT_ID
    ])];

    const results = await Promise.allSettled(
      chatIds.map(async (id) => {
        const response = await fetch(
          `https://api.telegram.org/bot${TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              chat_id: id,
              text: text,
              parse_mode: "HTML"
            }),
            signal: AbortSignal.timeout(8000)
          }
        );

        const result = await response.json();

        if (!response.ok || !result.ok) {
          console.error("Telegram error", {
            destination: id === GROUP_CHAT_ID
              ? "group"
              : "personal",
            status: response.status
          });

          throw new Error("TELEGRAM_REJECTED");
        }

        return true;
      })
    );

    const sent = results.filter(
      r => r.status === "fulfilled"
    ).length;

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
