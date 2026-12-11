const alertService = require("../services/alertService");
const { respondError } = require("../utils/httpError");

exports.getAlerts = async (req, res) => {
  try {
    const alerts = await alertService.getAlerts(req.user.id);

    res.json(alerts);
  } catch (err) {
    respondError(res, err);
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const alert = await alertService.markAsRead(req.user.id, req.params.id);

    res.json(alert);
  } catch (err) {
    respondError(res, err);
  }
};
