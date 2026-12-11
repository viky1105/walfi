const activityService = require("../services/activityService");
const { respondError } = require("../utils/httpError");

exports.getRecentActivity = async (req, res) => {
  try {
    const activity = await activityService.getRecentActivity(req.user.id);

    res.json(activity);
  } catch (err) {
    respondError(res, err);
  }
};
