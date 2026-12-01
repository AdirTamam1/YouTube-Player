const fs = require("fs");
const path = require("path");

const ENV_DIR = path.join(__dirname, "..", "env");

/**
 * Minimal .env parser.
 *
 * Deliberately dependency-free: the previous `custom-env` setup depended on
 * `process.env.NODE_ENV` being set by the npm script, which only worked on
 * Windows (`SET NODE_ENV=local`) and failed silently everywhere else.
 *
 * Real environment variables always win over values from the file, so a host
 * (Render, Railway, Fly, …) can override anything without editing files.
 */
function parseEnvFile(contents) {
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separator = line.indexOf("=");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();

    // Strip one layer of matching quotes: KEY="value" and KEY='value'
    const quoted =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"));
    if (quoted && value.length >= 2) {
      value = value.slice(1, -1);
    }

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

/**
 * Loads env/.env.<NODE_ENV>, falling back to env/.env.
 *
 * Finding no file is not an error: in production the host injects the real
 * environment variables and there is nothing on disk to read.
 */
function loadEnvFile() {
  const envName = process.env.NODE_ENV || "local";
  const candidates = [
    path.join(ENV_DIR, `.env.${envName}`),
    path.join(ENV_DIR, ".env"),
  ];

  for (const file of candidates) {
    if (fs.existsSync(file)) {
      parseEnvFile(fs.readFileSync(file, "utf8"));
      return file;
    }
  }
  return null;
}

/**
 * Atlas's generated credentials file calls the connection string MONGODB_URI,
 * while this project has always called it MONGO_CONNECTION_STRING. Accept
 * either so an Atlas file can be pasted in unchanged.
 */
function normaliseAliases() {
  if (!process.env.MONGO_CONNECTION_STRING && process.env.MONGODB_URI) {
    process.env.MONGO_CONNECTION_STRING = process.env.MONGODB_URI;
  }
}

/**
 * Fails fast with an actionable message rather than letting the server boot
 * into a broken state. A missing connection string used to surface as an
 * unhandled promise rejection with no explanation.
 */
function validate() {
  const missing = [];
  if (!process.env.MONGO_CONNECTION_STRING) missing.push("MONGO_CONNECTION_STRING (or MONGODB_URI)");
  if (!process.env.JWT_SECRET) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    console.error(
      [
        "",
        "Configuration error: required environment variables are not set.",
        "",
        ...missing.map((name) => `  - ${name}`),
        "",
        "Local development: copy server/.env.example to server/env/.env.local",
        "and fill in the values.",
        "",
        "Hosted: set them in your host's environment variable settings.",
        "",
      ].join("\n")
    );
    process.exit(1);
  }
}

function load() {
  const loadedFrom = loadEnvFile();
  normaliseAliases();
  validate();

  const config = {
    port: Number(process.env.PORT) || 3002,
    nodeEnv: process.env.NODE_ENV || "local",
    mongoUri: process.env.MONGO_CONNECTION_STRING,
    // The Atlas connection string usually has no database path, which would
    // silently put every document in a database called "test". Set it here.
    dbName: process.env.MONGO_DB_NAME || "YouTube",
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    maxUploadBytes: (Number(process.env.MAX_UPLOAD_MB) || 25) * 1024 * 1024,
    loadedFrom,
  };

  return config;
}

module.exports = { load, parseEnvFile };
