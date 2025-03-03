const { sign, verify } = require('../services/jwtService');

// Use a middleware to check if the user is logged in
async function isLogged(req) {
  if (!req.headers.authorization) {
    return null;
  }
  const token = req.headers.authorization.split(' ')[1];
  if (!token) {
    return null;
  }

  try {
    const payload = verify(token);
    req.username = payload.username;
    req.userId = payload.userId;
    return payload.username;
  } catch (error) {
    return null;
  }
}

async function checkLogin(req, res, next) {
  const username = await isLogged(req);
  if (!username) {
    req.username = null;
    req.userId = null;
  }
  next();
}

async function requireLogin(req, res, next) {
  const username = await isLogged(req);
  if (!username) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}


module.exports = {
  checkLogin,
  requireLogin,
};