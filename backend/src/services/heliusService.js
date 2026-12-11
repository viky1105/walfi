const axios = require("axios");

const HELIUS_WEBHOOK_API = "https://api-mainnet.helius-rpc.com/v0/webhooks";

async function updateWebhook(accountAddresses) {
  const apiKey = process.env.HELIUS_API_KEY;
  const webhookId = process.env.HELIUS_WEBHOOK_ID;
  const required = {
    HELIUS_API_KEY: apiKey,
    HELIUS_WEBHOOK_ID: webhookId,
    WEBHOOK_URL: process.env.WEBHOOK_URL,
  };
  const missing = Object.keys(required).filter((key) => !required[key]);

  if (missing.length > 0) {
    throw new Error(`Helius monitoring is not configured: ${missing.join(", ")}`);
  }

  if (accountAddresses.length === 0) {
    throw new Error("No active wallets are available to sync to Helius.");
  }

  const url = `${HELIUS_WEBHOOK_API}/${webhookId}?api-key=${apiKey}`;
  const payload = {
    webhookURL: required.WEBHOOK_URL,
    accountAddresses,
    transactionTypes: ["ANY"],
    webhookType: "enhanced",
  };

  if (process.env.HELIUS_WEBHOOK_SECRET) {
    payload.authHeader = process.env.HELIUS_WEBHOOK_SECRET;
  }

  const response = await axios.put(url, payload);

  let webhook = response.data;

  if (webhook.active === false) {
    const reactivated = await axios.patch(url, { active: true });
    webhook = reactivated.data;
    console.log("Helius webhook was disabled and has been re-enabled.");
  }

  if (webhook.active === false) {
    throw new Error("Helius webhook is inactive after synchronization.");
  }

  console.log(
    `Helius webhook synced with ${accountAddresses.length} wallet(s) at ${required.WEBHOOK_URL}.`,
  );
  return webhook;
}

module.exports = {
  updateWebhook,
};
