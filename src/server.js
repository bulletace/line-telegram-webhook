const express = require("express");
const {
  port,
  lineChannelSecret,
  telegramBotToken,
  telegramChatIds,
  getMissingEnv
} = require("./config");
const { classifyMessage } = require("./classifier");
const { verifyLineSignature, getLineUserId } = require("./line");
const { buildTelegramMessage, sendTelegramMessage } = require("./telegram");

const app = express();

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  })
);

app.get("/", (req, res) => {
  res.json({
    ok: true,
    service: "line-telegram-webhook"
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/line/webhook", async (req, res) => {
  const signature = req.get("x-line-signature");
  const isValidSignature = verifyLineSignature(lineChannelSecret, req.rawBody, signature);

  if (!isValidSignature) {
    return res.status(401).json({ error: "Invalid LINE signature." });
  }

  const events = Array.isArray(req.body.events) ? req.body.events : [];

  try {
    await Promise.all(
      events.map(async (event) => {
        if (event.type !== "message" || !event.message || event.message.type !== "text") {
          return;
        }

        const text = event.message.text;
        const category = classifyMessage(text);
        const chatId = telegramChatIds[category] || telegramChatIds.general;
        const userId = getLineUserId(event);
        const receivedAt = new Date().toISOString();
        const message = buildTelegramMessage({
          category,
          userId,
          text,
          receivedAt
        });

        await sendTelegramMessage({
          botToken: telegramBotToken,
          chatId,
          message
        });
      })
    );

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Failed to process LINE webhook:", error.response ? error.response.data : error.message);
    return res.status(500).json({ error: "Failed to process webhook." });
  }
});

const missingEnv = getMissingEnv();

if (missingEnv.length > 0) {
  console.warn(`Missing environment variables: ${missingEnv.join(", ")}`);
}

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
