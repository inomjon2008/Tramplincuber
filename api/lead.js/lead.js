
module.exports = async function (req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false });
  }

  const TOKEN = process.env.BOT_TOKEN;
  const CHAT_ID = process.env.CHAT_ID;

  if (!TOKEN || !CHAT_ID) {
    return res.status(500).json({ ok: false });
  }

  try {
    const data = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    if (data.website) {
      return res.status(400).json({ ok: false });
    }

    const phone = String(data.phone || "").replace(/\D/g, "");

    if (!/^998\d{9}$/.test(phone)) {
      return res.status(400).json({ ok: false });
    }

    const val = (v) => String(v || "-").slice(0, 200);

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

    const response = await fetch(
      `https://api.telegram.org/bot${TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: text
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      return res.status(502).json({ ok: false });
    }

    return res.status(200).json({ ok: true });

  } catch (error) {
    return res.status(500).json({ ok: false });
  }
};
