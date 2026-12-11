const crypto = require("crypto");
const { PublicKey } = require("@solana/web3.js");
const supabase = require("../config/supabase");
const nacl = require("tweetnacl");
const bs58 = require("bs58").default;

const userRepository = require("../repositories/userRepository");
const { generateToken } = require("../utils/jwt");
const { messageMatchesChallenge } = require("../utils/challenge");
const { badRequest } = require("../utils/httpError");

function assertWalletAddress(walletAddress) {
  try {
    return new PublicKey(walletAddress).toBase58();
  } catch {
    throw badRequest("A valid Solana wallet address is required.");
  }
}

async function createChallenge(walletAddress) {
  const wallet = assertWalletAddress(walletAddress);
  const nonce = crypto.randomBytes(32).toString("hex");

  // Expires in 5 minutes
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  // Remove any previous challenge for this wallet
  await supabase
    .from("auth_challenges")
    .delete()
    .eq("wallet_address", wallet);

  // Save the new challenge
  const { error } = await supabase.from("auth_challenges").insert([
    {
      wallet_address: wallet,
      nonce,
      expires_at: expiresAt.toISOString(),
    },
  ]);

  if (error) {
    throw error;
  }
  const timestamp = new Date().toISOString();
  return {
    message: `Welcome to Walfi

Sign this message to authenticate with Walfi.

This request will not trigger a blockchain transaction or cost any SOL.

Nonce:
${nonce}

Timestamp:
${timestamp}
`,
    nonce,
  };
}

async function verifySignature(body) {
  const wallet = assertWalletAddress(body?.wallet);
  const { signature, message } = body || {};

  if (typeof signature !== "string" || signature.length < 64 || signature.length > 200) {
    throw badRequest("A wallet signature is required.");
  }

  const challenge = await userRepository.findChallenge(wallet);

  if (!challenge) {
    throw badRequest("Challenge not found.");
  }

  if (new Date() > new Date(challenge.expires_at)) {
    await userRepository.deleteChallenge(wallet);

    throw badRequest("Challenge expired.");
  }

  if (!messageMatchesChallenge(message, challenge.nonce)) {
    throw badRequest("Sign the latest Walfi login message from your wallet.");
  }

  let verified = false;

  try {
    verified = nacl.sign.detached.verify(
      new TextEncoder().encode(message),
      bs58.decode(signature),
      bs58.decode(wallet),
    );
  } catch {
    throw badRequest("Invalid signature.");
  }

  if (!verified) {
    throw badRequest("Invalid signature.");
  }

  let user = await userRepository.findByWallet(wallet);

  if (!user) {
    user = await userRepository.createUser(wallet);
  }

  await userRepository.updateLastLogin(user.id);

  await userRepository.deleteChallenge(wallet);

  const token = generateToken(user);

  return {
    token,
    user,
  };
}

module.exports = {
  createChallenge,
  verifySignature,
};
