require("dotenv").config();

const baseRequiredEnv = [
  "LINE_CHANNEL_SECRET",
  "LINE_CHANNEL_ACCESS_TOKEN",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID_CHILDCARE",
  "TELEGRAM_CHAT_ID_LACTATION",
  "TELEGRAM_CHAT_ID_POSTPARTUM_REHAB",
  "TELEGRAM_CHAT_ID_24H_PROTECTION"
];

function getMissingEnv() {
  const missing = baseRequiredEnv.filter((key) => !process.env[key]);

  if (!getSupervisorChatId()) {
    missing.push("TELEGRAM_CHAT_ID_SUPERVISOR");
  }

  if (!getOtherChatId()) {
    missing.push("TELEGRAM_CHAT_ID_OTHER");
  }

  return missing;
}

function getSupervisorChatId() {
  return (
    process.env.TELEGRAM_CHAT_ID_SUPERVISOR ||
    process.env.TELEGRAM_CHAT_ID_GENERAL ||
    process.env.TELEGRAM_CHAT_ID_URGENT
  );
}

function getOtherChatId() {
  return (
    process.env.TELEGRAM_CHAT_ID_OTHER ||
    process.env.TELEGRAM_CHAT_ID_GENERAL ||
    process.env.TELEGRAM_CHAT_ID_URGENT
  );
}

const telegramChatIds = {
  supervisor: getSupervisorChatId(),
  childcare: process.env.TELEGRAM_CHAT_ID_CHILDCARE,
  lactation: process.env.TELEGRAM_CHAT_ID_LACTATION,
  postpartum_rehab: process.env.TELEGRAM_CHAT_ID_POSTPARTUM_REHAB,
  "24h protection": process.env.TELEGRAM_CHAT_ID_24H_PROTECTION,
  other: getOtherChatId()
};

module.exports = {
  port: process.env.PORT || 3000,
  lineChannelSecret: process.env.LINE_CHANNEL_SECRET,
  lineChannelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChatIds,
  getMissingEnv
};
