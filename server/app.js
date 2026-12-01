// Configuration must load before any module that reads process.env.
const config = require("./config/env").load();

const path = require("path");
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const connectToDatabase = require("./db/connection");
const { initBucket } = require("./services/fileStore");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging is useful locally and just noise (and a slow disk write) on a
// host, where every log line is retained.
if (config.nodeEnv !== "production") {
  app.use((req, res, next) => {
    console.log(`Request: ${req.method} ${req.path}`);
    next();
  });
}

// Health check for the host's uptime monitoring. Reports database state too,
// so a half-broken deploy is visible without digging through logs.
app.get("/healthz", (req, res) => {
  const mongoose = require("mongoose");
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "disconnected",
    uptimeSeconds: Math.round(process.uptime()),
  });
});

// The React production build, served from the same origin as the API so the
// frontend needs no absolute URLs and there are no CORS concerns in production.
// Resolved from __dirname rather than the working directory, so `npm start`
// behaves the same no matter where it is run from.
const BUILD_DIR = path.join(__dirname, "build");
app.use(express.static(BUILD_DIR));

app.use("/", require("./routes/index"));

// Final error handler. Without this, a multer rejection (such as a file over
// the size limit) returns an HTML stack trace instead of JSON.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: `File too large. The limit is ${Math.round(config.maxUploadBytes / 1024 / 1024)}MB.`,
    });
  }

  console.error("Unhandled error:", error);
  return res.status(500).json({ error: "Internal server error" });
});

async function start() {
  try {
    await connectToDatabase({ uri: config.mongoUri, dbName: config.dbName });
    initBucket();
  } catch (error) {
    console.error(`\nStartup failed.\n  ${error.message}\n`);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
    if (config.loadedFrom) {
      console.log(`Configuration loaded from ${config.loadedFrom}`);
    }
  });
}

// Surface anything that escapes the request cycle instead of dying silently.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

start();

module.exports = app;
