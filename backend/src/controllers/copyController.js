const copyService = require("../services/copyService");
const telegramService = require("../services/telegramService");
const { respondError, badRequest } = require("../utils/httpError");
const { assertSlippageBps } = require("../config/limits");

exports.getSettings = async (req, res) => {
  try {
    const settings = await copyService.getSettings(req.user.id);
    res.json(settings);
  } catch (err) {
    respondError(res, err);
  }
};

exports.saveSettings = async (req, res) => {
  try {
    const fixedSol = Number(req.body.fixed_sol);
    if (!Number.isFinite(fixedSol) || fixedSol <= 0) {
      throw badRequest("fixed_sol must be greater than zero");
    }

    const slippageBps = assertSlippageBps(req.body.slippage_bps);

    const settings = await copyService.saveSettings(req.user.id, {
      enabled: Boolean(req.body.enabled),
      fixed_sol: fixedSol,
      slippage_bps: slippageBps,
      // The signed-in wallet is the only wallet this account can use for copy trades.
      execution_wallet: req.user.wallet,
    });
    res.json(settings);
  } catch (err) {
    respondError(res, err);
  }
};

exports.generateLinkCode = async (req, res) => {
  try {
    const { code, expiresAt } = await copyService.generateLinkCode(req.user.id);

    res.json({
      code,
      expires_at: expiresAt,
      bot_url: telegramService.getBotDeepLink(code),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to generate a Telegram link code." });
  }
};

exports.setBotExecutionWallet = async (req, res) => {
  const { execution_wallet } = req.body;

  if (!execution_wallet) {
    return res
      .status(400)
      .json({ message: "execution_wallet is required" });
  }

  if (execution_wallet !== req.user.wallet) {
    return res.status(400).json({
      message: "Execution wallet must match the wallet signed in to Walfi.",
    });
  }

  const settings = await copyService.saveSettings(req.user.id, {
    execution_wallet,
  });

  res.json(settings);
};
