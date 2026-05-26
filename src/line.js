const crypto = require("crypto");
const axios = require("axios");

function verifyLineSignature(channelSecret, rawBody, signature) {
  if (!channelSecret || !rawBody || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", channelSecret)
    .update(rawBody)
    .digest("base64");

  const expectedBuffer = Buffer.from(expectedSignature);
  const signatureBuffer = Buffer.from(signature);

  return (
    expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer)
  );
}

function getLineUserId(event) {
  return event && event.source ? event.source.userId || event.source.groupId || event.source.roomId : "unknown";
}

async function fetchLineUserProfile(channelAccessToken, userId) {
  if (!channelAccessToken || !userId || userId === "unknown") {
    return null;
  }

  try {
    const response = await axios.get(`https://api.line.me/v2/bot/profile/${encodeURIComponent(userId)}`, {
      headers: {
        Authorization: `Bearer ${channelAccessToken}`
      }
    });

    return response.data;
  } catch (error) {
    console.warn("Failed to fetch LINE user profile:", error.response ? error.response.data : error.message);
    return null;
  }
}

module.exports = {
  verifyLineSignature,
  getLineUserId,
  fetchLineUserProfile
};
