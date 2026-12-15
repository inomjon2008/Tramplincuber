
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

    const val = (v) => String(v || "-")
      .replace(/[\r\n]+/g, " ")
      .slice(0, 200);

    const text = [
      "🚀 TRAMPLIN | YANGI LID",
      "",
      `👤 Ismi: ${val(data.name)}`,
      `📞 Telefon: +${phone}`,
      `📍 Hudud: ${val(data.region)}`,
      `🎓 Format: ${val(data.format)}`,
      `💻 Daraja: ${val(data.level)}`,
      "",
      `🕐 Vaqt: ${new Date().toLocaleString("uz-UZ", {
        timeZone: "Asia/Tashkent"
      })}`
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
              text: text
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
