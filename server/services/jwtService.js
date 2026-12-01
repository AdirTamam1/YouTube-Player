const jwt = require("jsonwebtoken");

// Read lazily rather than at module load: that way this module cannot be
// imported before config/env.js has populated process.env.
function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) {
    throw new Error("JWT_SECRET is not set");
  }
  return value;
}

function sign(payload) {
  // Tokens previously had no expiry, so a leaked token was valid forever.
  return jwt.sign(payload, secret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function verify(token) {
  return jwt.verify(token, secret());
}

module.exports = {
  sign,
  verify,
};
