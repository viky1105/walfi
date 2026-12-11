const { PublicKey } = require("@solana/web3.js");
const { z } = require("zod");

const walletRepository = require("../repositories/walletRepository");
const { badRequest, HttpError } = require("../utils/httpError");
const { assertCanTrackAnotherWallet } = require("../config/limits");

const addWalletSchema = z.object({
  nickname: z.string().trim().min(1).max(32),
  wallet_address: z.string().trim().min(32).max(44),
});
const walletManager = require("../managers/WalletManager");
const activityRepository = require("../repositories/activityRepository");
const alertRepository = require("../repositories/alertRepository");
const paperTradeRepository = require("../repositories/paperTradeRepository");

async function addWallet(userId, body) {
  const parsed = addWalletSchema.safeParse(body);

  if (!parsed.success) {
    throw badRequest("Enter a nickname (1–32 characters) and a Solana address.");
  }

  const { wallet_address, nickname } = parsed.data;

  try {
    new PublicKey(wallet_address);
  } catch {
    throw badRequest("Invalid Solana wallet.");
  }

  // Check if already tracking
  const existingWallet = await walletRepository.findWallet(
    userId,
    wallet_address,
  );

  if (existingWallet) {
    throw badRequest("You're already tracking this wallet.");
  }

  const tracked = await walletRepository.getWallets(userId);
  assertCanTrackAnotherWallet(tracked?.length || 0);

  const wallet = await walletRepository.createWallet(
    userId,
    wallet_address,
    nickname,
  );
  try {
    await walletManager.syncWallets();
  } catch (err) {
    await walletRepository.deleteWallet(userId, wallet.id);
    throw new HttpError(
      502,
      "The wallet was not saved because monitoring could not be started. Try again.",
    );
  }
  return wallet;
}

async function getWallets(userId) {
  return walletRepository.getWallets(userId);
}

async function getWallet(userId, walletId) {
  try {
    return await walletRepository.getWalletById(userId, walletId);
  } catch (err) {
    if (err.code === "PGRST116") {
      throw new HttpError(404, "Wallet not found.");
    }

    throw err;
  }
}

async function deleteWallet(userId, walletId) {
  const wallet = await getWallet(userId, walletId);

  await Promise.all([
    activityRepository.deleteActivitiesByWalletId(wallet.id),
    alertRepository.deleteAlertsByWallet(userId, wallet.id, wallet.nickname),
    paperTradeRepository.deletePaperTradesByTrackedWallet(userId, wallet.id),
  ]);

  await walletRepository.deleteWallet(userId, wallet.id);

  try {
    await walletManager.syncWallets();
  } catch (err) {
    console.error("Wallet was deleted, but Helius resync failed:", err.message);
  }
}

module.exports = {
  addWallet,
  getWallets,
  getWallet,
  deleteWallet,
};
