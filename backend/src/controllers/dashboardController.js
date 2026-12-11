const walletRepository = require("../repositories/walletRepository");
const { respondError } = require("../utils/httpError");

exports.getStats = async (req, res) => {
  try {
    const wallets = await walletRepository.getWallets(req.user.id);

    res.json({
      trackedWallets: wallets.length,
      signalsToday: 0,
      activeAlerts: 0,
      winRate: "--",
    });
  } catch (err) {
    respondError(res, err);
  }
};
