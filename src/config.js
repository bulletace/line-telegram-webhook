require("dotenv").config();

const requiredEnv = [
  "LINE_CHANNEL_SECRET",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID_CHILDCARE",
  "TELEGRAM_CHAT_ID_LACTATION",
  "TELEGRAM_CHAT_ID_POSTPARTUM_REHAB",
  "TELEGRAM_CHAT_ID_24H_PROTECTION",
  "TELEGRAM_CHAT_ID_URGENT",
  "TELEGRAM_CHAT_ID_GENERAL"
];

function getMissingEnv() {
  return requiredEnv.filter((key) => !process.env[key]);
}

const telegramChatIds = {
  childcare: process.env.TELEGRAM_CHAT_ID_CHILDCARE,
  lactation: process.env.TELEGRAM_CHAT_ID_LACTATION,
  postpartum_rehab: process.env.TELEGRAM_CHAT_ID_POSTPARTUM_REHAB,
  "24h protection": process.env.TELEGRAM_CHAT_ID_24H_PROTECTION,
  urgent: process.env.TELEGRAM_CHAT_ID_URGENT,
  general: process.env.TELEGRAM_CHAT_ID_GENERAL
};

module.exports = {
  port: process.env.PORT || 3000,
  lineChannelSecret: process.env.LINE_CHANNEL_SECRET,
  lineChannelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChatIds,
  getMissingEnv
};
