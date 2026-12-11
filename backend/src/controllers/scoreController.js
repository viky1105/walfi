const scoreService = require("../services/scoreService");
const { respondError } = require("../utils/httpError");

exports.getWalletScores = async (req, res) => {
  try {
    const data = await scoreService.getWalletScores(req.user.id);

    res.json(data);
  } catch (err) {
    respondError(res, err);
  }
};
