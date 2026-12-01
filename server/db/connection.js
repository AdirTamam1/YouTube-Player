const mongoose = require("mongoose");

/**
 * Connects to MongoDB and resolves only once the connection is usable.
 *
 * The previous code called `mongoose.connect(...)` without awaiting it and
 * without a catch, so an Atlas authentication failure or an IP that was not on
 * the access list became an unhandled rejection: the server would start,
 * report "running on port 3002", and then fail every request with no clue why.
 */
async function connectToDatabase({ uri, dbName }) {
  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected. The driver will attempt to reconnect.");
  });

  try {
    await mongoose.connect(uri, {
      dbName,
      serverSelectionTimeoutMS: 15000,
    });
  } catch (error) {
    throw new Error(explainConnectionFailure(error));
  }

  console.log(`MongoDB connected (database: "${mongoose.connection.name}")`);
  return mongoose.connection;
}

/**
 * Turns the driver's generic errors into the three things that are actually
 * wrong 95% of the time when connecting to Atlas.
 */
function explainConnectionFailure(error) {
  const message = error && error.message ? error.message : String(error);

  if (/bad auth|Authentication failed/i.test(message)) {
    return [
      "MongoDB rejected the credentials.",
      "Check the username and password in your connection string.",
      "If the password contains @ : / ? # [ ] or %, it must be percent-encoded.",
      `Driver message: ${message}`,
    ].join("\n  ");
  }

  if (/ENOTFOUND|querySrv|getaddrinfo/i.test(message)) {
    return [
      "MongoDB host could not be resolved.",
      "Check the cluster hostname in your connection string.",
      `Driver message: ${message}`,
    ].join("\n  ");
  }

  if (/timed out|ETIMEDOUT|ServerSelectionError/i.test(message)) {
    return [
      "Could not reach the MongoDB cluster before timing out.",
      "This is almost always the Atlas IP access list: open Atlas ->",
      "Network Access and allow your current IP, or 0.0.0.0/0 for a hosted app.",
      `Driver message: ${message}`,
    ].join("\n  ");
  }

  return `Could not connect to MongoDB.\n  Driver message: ${message}`;
}

module.exports = connectToDatabase;
