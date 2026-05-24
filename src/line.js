const crypto = require("crypto");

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

module.exports = {
  verifyLineSignature,
  getLineUserId
};
