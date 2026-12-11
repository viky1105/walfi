const { PublicKey } = require("@solana/web3.js");

const paperTradeRepository = require("../repositories/paperTradeRepository");
const { getSwapTransaction } = require("./jupiterSwapService");
const { badRequest } = require("../utils/httpError");

function assertExecutionWallet(publicKey, sessionWallet) {
  let parsed;

  try {
    parsed = new PublicKey(publicKey).toBase58();
  } catch {
    throw badRequest("Connect your wallet before preparing this copy trade.");
  }

  if (sessionWallet && parsed !== sessionWallet) {
    throw badRequest(
      "Connect the same wallet you used to sign in before preparing a copy trade.",
    );
  }

  return parsed;
}

async function prepareTrade(id, userId, publicKey, sessionWallet) {
  const executionWallet = assertExecutionWallet(publicKey, sessionWallet);
  const trade = await paperTradeRepository.getTrade(id, userId);

  if (!trade) {
    throw badRequest("Trade not found.");
  }

  const swap = await getSwapTransaction(trade.quote, executionWallet);

  return {
    id: trade.id,
    swapTransaction: swap.swapTransaction,
    status: trade.status,
  };
}

module.exports = {
  prepareTrade,
};
