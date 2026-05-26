const express = require("express");
const {
  port,
  lineChannelSecret,
  lineChannelAccessToken,
  telegramBotToken,
  telegramChatIds,
  getMissingEnv
} = require("./config");
const { classifyMessage } = require("./classifier");
const { verifyLineSignature, getLineUserId, fetchLineUserProfile } = require("./line");
const { buildTelegramMessage, sendTelegramMessage } = require("./telegram");

const app = express();

function getNotificationChatIds(category) {
  const supervisorChatId = telegramChatIds.supervisor;
  const categoryChatId = ["urgent", "general"].includes(category)
    ? telegramChatIds.other
    : telegramChatIds[category];
  const chatIds = [supervisorChatId];

  if (categoryChatId && categoryChatId !== supervisorChatId) {
    chatIds.push(categoryChatId);
  }

  return [...new Set(chatIds.filter(Boolean))];
}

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
        const chatIds = getNotificationChatIds(category);
        const userId = getLineUserId(event);
        const userProfile = await fetchLineUserProfile(lineChannelAccessToken, userId);
        const receivedAt = new Date().toISOString();
        const message = buildTelegramMessage({
          category,
          userId,
          userDisplayName: userProfile ? userProfile.displayName : null,
          text,
          receivedAt
        });

        await Promise.all(
          chatIds.map((chatId) =>
            sendTelegramMessage({
              botToken: telegramBotToken,
              chatId,
              message
            })
          )
        );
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
