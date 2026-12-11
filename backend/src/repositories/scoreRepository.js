const supabase = require("../config/supabase");

async function getWalletScores(userId) {
  const { data: wallets, error } = await supabase
    .from("tracked_wallets")
    .select("*")
    .eq("user_id", userId);

  if (error) throw error;

  // Scores used to be random on every request. Until a real performance
  // model exists, return the tracked wallet without fabricated metrics.
  const scoredWallets = wallets.map((wallet) => ({
    ...wallet,
    score: null,
    winRate: null,
    activityScore: null,
    consistencyScore: null,
    tradeScore: null,
  }));

  return scoredWallets;
}

module.exports = {
  getWalletScores,
};
