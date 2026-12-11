const express = require("express");
const router = express.Router();

const { authLimiter } = require("../middleware/rateLimit");
const {
  getChallenge,
  verifySignature,
} = require("../controllers/authController");

router.use(authLimiter);

router.get("/challenge", getChallenge);

router.post("/verify", verifySignature);

module.exports = router;
