require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { corsOrigin, assertRequiredEnv } = require("./config/env");
const { respondError } = require("./utils/httpError");
const { apiLimiter } = require("./middleware/rateLimit");
const supabase = require("./config/supabase");

const authRoutes = require("./routes/authRoutes");
const walletRoutes = require("./routes/walletRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const activityRoutes = require("./routes/activityRoutes");
const alertRoutes = require("./routes/alertRoutes");
const tradeRoutes = require("./routes/tradeRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const scoreRoutes = require("./routes/scoreRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const copyRoutes = require("./routes/copyRoutes");
const paperTradeRoutes = require("./routes/paperTradeRoutes");
const executionRoutes = require("./routes/executionRoutes");
const broadcastRoutes = require("./routes/broadcastRoutes");

assertRequiredEnv();

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  }),
);

app.use(express.json({ limit: "2mb" }));

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "walfi-api",
    uptime: Math.round(process.uptime()),
  });
});

app.get("/health/ready", async (req, res) => {
  try {
    const { error } = await supabase.from("users").select("id").limit(1);

    if (error) {
      console.error("Readiness check failed:", error.message);
      return res.status(503).json({
        status: "degraded",
        checks: { database: "error" },
      });
    }

    return res.json({
      status: "ok",
      checks: { database: "ok" },
    });
  } catch (err) {
    console.error("Readiness check failed:", err.message);
    return res.status(503).json({
      status: "degraded",
      checks: { database: "error" },
    });
  }
});

app.get("/", (req, res) => {
  res.json({ service: "walfi-api", status: "ok" });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/wallets", walletRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/trades", tradeRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/scores", scoreRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/copy", copyRoutes);
app.use("/api/paper-trades", paperTradeRoutes);
app.use("/api/execute", executionRoutes);
app.use("/api/broadcast", broadcastRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  respondError(res, err);
});

module.exports = app;
