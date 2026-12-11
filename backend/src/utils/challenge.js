function messageMatchesChallenge(message, nonce) {
  if (typeof message !== "string" || typeof nonce !== "string") return false;
  if (!nonce || nonce.length < 16 || message.length === 0 || message.length > 2000) {
    return false;
  }

  return message.split(/\r?\n/).some((line) => line.trim() === nonce);
}

module.exports = {
  messageMatchesChallenge,
};
