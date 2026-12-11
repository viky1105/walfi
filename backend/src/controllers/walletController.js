const walletService = require("../services/walletService");
const { respondError } = require("../utils/httpError");

exports.addWallet = async (req, res) => {
  try {
    const result = await walletService.addWallet(
      req.user.id,

      req.body,
    );

    res.status(201).json(result);
  } catch (err) {
    respondError(res, err);
  }
};

exports.getWallets = async (req, res) => {
  try {
    const wallets = await walletService.getWallets(req.user.id);

    res.json(wallets);
  } catch (err) {
    respondError(res, err);
  }
};

exports.getWallet = async (req, res) => {
  try {
    const wallet = await walletService.getWallet(req.user.id, req.params.id);

    res.json(wallet);
  } catch (err) {
    respondError(res, err, "Wallet not found.");
  }
};

exports.deleteWallet = async (req, res) => {
  try {
    await walletService.deleteWallet(req.user.id, req.params.id);
    res.sendStatus(204);
  } catch (err) {
    respondError(res, err);
  }
};
