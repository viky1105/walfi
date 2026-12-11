const broadcastService = require("../services/broadcastService");
const { respondError } = require("../utils/httpError");

exports.broadcast = async (req, res) => {
  try {
    const result = await broadcastService.broadcastTrade(
      req.user.id,
      req.body.tradeId,
      req.body.signedTransaction,
    );

    res.json(result);
  } catch (err) {
    respondError(res, err, "Unable to broadcast this trade.");
  }
};
