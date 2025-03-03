const userService = require("../services/userService");

async function createUser(req, res) {
  const { username, password, displayName } = req.body;

  if ([username, password, displayName].includes(undefined)) {
    return res.status(400).json({ message: "Missing required information" });
  }

  const newUser = await userService.create(username, displayName, password, req.file);
  // If the username is already taken
  if (newUser === null) {
    return res.status(409).json({ message: "Username already taken" });
  }
  const copied = (({ password, ...newUser }) => newUser)(newUser);
  return res.status(200).json(copied);
}

async function getUser(req, res) {
  const { id } = req.params;

  if (id === undefined) {
    return res.status(400).json({ message: "Missing required information" });
  }

  const user = await userService.findById(id);

  if (user === null) {
    return res.status(404).json({ message: "User not found" });
  }

  // Don't want to send the password
  const copied = (({ password, ...user }) => user)(user);
  res.status(200).json(copied);
}

async function updateUser(req, res) {
  const { id } = req.params;
  const { displayName, password } = req.body;

  if (id === undefined) {
    return res.status(400).json({ message: "Missing required information" });
  }

  // Check if current user is the same as the user being updated
  const user = await userService.findById(id);
  if (!user || req.username !== user.username) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const updatedUser = await userService.update(id, displayName, password, req.file);
  if (updatedUser === null) {
    return res.status(404).json({ message: "User not found" });
  }

  const copied = (({ password, ...updatedUser }) => updatedUser)(updatedUser);
  res.status(200).json(copied);
}

async function removeUser(req, res) {
  const { id } = req.params;

  if (id === undefined) {
    return res.status(400).json({ message: "Missing required information" });
  }

  // Check if current user is the same as the user being deleted
  if (req.userId !== id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const removed = await userService.remove(id);
  if (!removed) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ message: "User removed" });
}

module.exports = {
  createUser,
  getUser,
  updateUser,
  removeUser,
};
