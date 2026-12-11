const executionService = require("../services/executionService");
const { respondError } = require("../utils/httpError");

exports.executeTrade = async (req, res) => {
  try {
    const result = await executionService.prepareTrade(
      req.params.id,
      req.user.id,
      req.body.publicKey,
      req.user.wallet,
    );

    res.json(result);
  } catch (err) {
    respondError(res, err, "Unable to prepare trade.");
  }
};
