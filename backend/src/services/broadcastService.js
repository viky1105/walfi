const { VersionedTransaction } = require("@solana/web3.js");

const paperTradeRepository = require("../repositories/paperTradeRepository");
const { badRequest } = require("../utils/httpError");
const {
  getConnection,
  confirmSignature,
} = require("./solanaRpc");

async function confirmInBackground(tradeId, signature) {
  const connection = getConnection();

  if (!connection) return;

  try {
    await confirmSignature(connection, signature, 120_000);
    await paperTradeRepository.finishTrade(tradeId, signature);
  } catch (err) {
    if (err.code === "CONFIRM_TIMEOUT") {
      console.error(
        "Copy trade is still confirming after the follow-up window:",
        signature,
      );
      return;
    }

    console.error("Background confirmation failed:", err.message);

    if (err.statusCode === 400) {
      await paperTradeRepository.updateStatus(tradeId, { status: "FAILED" });
    }
  }
}

async function broadcastTrade(userId, tradeId, signedTransaction) {
  if (!tradeId) {
    throw badRequest("A trade id is required.");
  }

  if (
    typeof signedTransaction !== "string" ||
    signedTransaction.length < 32 ||
    signedTransaction.length > 12_000
  ) {
    throw badRequest("A signed transaction is required.");
  }

  const trade = await paperTradeRepository.getTrade(tradeId, userId);

  if (!trade) {
    throw badRequest("Trade not found.");
  }

  if (trade.status !== "READY_TO_SIGN") {
    throw badRequest("Trade is no longer executable.");
  }

  let transaction;

  try {
    transaction = VersionedTransaction.deserialize(
      Buffer.from(signedTransaction, "base64"),
    );
  } catch {
    throw badRequest("Signed transaction could not be read.");
  }

  const connection = getConnection();

  if (!connection) {
    throw badRequest("SOLANA_RPC is not configured.");
  }

  await paperTradeRepository.updateStatus(tradeId, { status: "EXECUTING" });

  try {
    const signature = await connection.sendTransaction(transaction);

    try {
      await confirmSignature(connection, signature);
    } catch (err) {
      if (err.code === "CONFIRM_TIMEOUT") {
        void confirmInBackground(tradeId, signature);
        return { signature, pending: true };
      }

      throw err;
    }

    try {
      await paperTradeRepository.finishTrade(tradeId, signature);
    } catch (err) {
      console.error(
        "Trade confirmed on-chain but the status update failed:",
        signature,
        err.message,
      );
    }

    return { signature };
  } catch (err) {
    await paperTradeRepository.updateStatus(tradeId, { status: "FAILED" });
    throw err;
  }
}

module.exports = {
  broadcastTrade,
};
