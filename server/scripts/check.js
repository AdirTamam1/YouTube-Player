/**
 * Preflight check: verifies configuration and the MongoDB Atlas connection
 * without starting the web server.
 *
 * Run `npm run check` before `npm start` to get a precise diagnosis instead of
 * a stack trace.
 */
const config = require("../config/env").load();
const mongoose = require("mongoose");
const connectToDatabase = require("../db/connection");
const { initBucket, getBucket } = require("../services/fileStore");

function redact(uri) {
  // mongodb+srv://user:password@host/... -> mongodb+srv://user:****@host/...
  return String(uri).replace(/:\/\/([^:@/]+):([^@]+)@/, "://$1:****@");
}

function line(label, value) {
  console.log(`  ${label.padEnd(22)} ${value}`);
}

async function main() {
  console.log("\nConfiguration");
  line("env file", config.loadedFrom || "none (using real environment variables)");
  line("NODE_ENV", config.nodeEnv);
  line("PORT", config.port);
  line("connection string", redact(config.mongoUri));
  line("database name", config.dbName);
  line("JWT_SECRET", config.jwtSecret ? `set (${config.jwtSecret.length} chars)` : "MISSING");
  line("JWT expiry", config.jwtExpiresIn);
  line("max upload size", `${Math.round(config.maxUploadBytes / 1024 / 1024)}MB`);

  if (config.jwtSecret === "secret") {
    console.log(
      '\n  Warning: JWT_SECRET is still the example value "secret".\n' +
      "  Anyone who knows it can forge a login token. Replace it before deploying."
    );
  }

  console.log("\nConnecting to MongoDB...");
  const started = Date.now();
  await connectToDatabase({ uri: config.mongoUri, dbName: config.dbName });
  console.log(`  Connected in ${Date.now() - started}ms`);

  initBucket();
  console.log("  GridFS bucket initialised");

  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("\nCollections");
  if (collections.length === 0) {
    console.log("  (none yet — the database is empty)");
  } else {
    for (const collection of collections) {
      const count = await mongoose.connection.db
        .collection(collection.name)
        .countDocuments();
      line(collection.name, `${count} document(s)`);
    }
  }

  const storedFiles = await getBucket().find({}).toArray();
  const totalBytes = storedFiles.reduce((sum, file) => sum + file.length, 0);
  console.log("\nStored files (GridFS)");
  line("count", storedFiles.length);
  line("total size", `${(totalBytes / 1024 / 1024).toFixed(2)}MB of 512MB free tier`);

  console.log("\nAll checks passed.\n");
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(async (error) => {
  console.error(`\nCheck failed.\n  ${error.message}\n`);
  try {
    await mongoose.disconnect();
  } catch (_) {
    /* ignore */
  }
  process.exit(1);
});
