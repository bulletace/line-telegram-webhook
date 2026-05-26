const axios = require("axios");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildTelegramMessage({ category, userId, userDisplayName, text, receivedAt }) {
  return [
    "<b>LINE Webhook 通知</b>",
    "",
    `<b>分類：</b>${escapeHtml(category)}`,
    `<b>LINE 使用者名稱：</b>${escapeHtml(userDisplayName || "無法取得")}`,
    `<b>LINE 使用者 ID：</b>${escapeHtml(userId)}`,
    `<b>原始訊息：</b>${escapeHtml(text)}`,
    `<b>收到時間：</b>${escapeHtml(receivedAt)}`
  ].join("\n");
}

async function sendTelegramMessage({ botToken, chatId, message }) {
  if (!botToken) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured.");
  }

  if (!chatId) {
    throw new Error("Telegram chat_id is not configured for this category.");
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  await axios.post(url, {
    chat_id: chatId,
    text: message,
    parse_mode: "HTML",
    disable_web_page_preview: true
  });
}

module.exports = {
  buildTelegramMessage,
  sendTelegramMessage
};
