const authService = require("../services/authService");
const { respondError } = require("../utils/httpError");

exports.getChallenge = async (req, res) => {
  try {
    const wallet = req.query.wallet;

    if (!wallet) {
      return res.status(400).json({
        message: "Wallet address required",
      });
    }

    const challenge = await authService.createChallenge(wallet);

    res.json(challenge);
  } catch (err) {
    respondError(res, err, "Internal Server Error");
  }
};

exports.verifySignature = async (req, res) => {
  try {
    const result = await authService.verifySignature(req.body);

    res.json(result);
  } catch (err) {
    respondError(res, err, "Internal Server Error");
  }
};
