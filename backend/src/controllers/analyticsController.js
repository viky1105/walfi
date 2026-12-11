const analyticsService = require("../services/analyticsService");
const { respondError } = require("../utils/httpError");

exports.getAnalytics = async (req, res) => {
  try {
    const analytics = await analyticsService.getAnalytics(req.user.id);

    res.json(analytics);
  } catch (err) {
    respondError(res, err);
  }
};
