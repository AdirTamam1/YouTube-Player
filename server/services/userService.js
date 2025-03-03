const User = require("../models/users");
const videoService = require("./videoService");
const commentService = require("./commentService");
const { generateUniqueId } = require("./idGenerator");
const { saveFile } = require("./publicFileUtils");

async function findAll() {
  // Return a copy of the users array
  return (await User.find()).map((user) => user.toObject());
}

async function findById(id) {
  try {
    const user = await User.findById(id);
    return user ? user.toObject() : null;
  } catch (e) {
    return null;
  }
}

async function findByUsername(username) {
  const user = await User.findOne({
    username,
  });
  return user ? user.toObject() : null;
}

async function create(username, displayName, password, pfpFile) {
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    return null;
  }

  // Save profile picture file
  let pfpUrl;
  if (pfpFile === undefined) {
    pfpUrl = "pfps/placeholder.jpg";
  } else {
    pfpUrl = saveFile("pfps", pfpFile, generateUniqueId());
  }

  const user = new User({
    username,
    displayName,
    password,
    pfp: pfpUrl,
  });

  await user.save();
  return user.toObject();
}

async function update(id, displayName, password, pfpFile) {
  try {
    const user = await User.findById(id);

    if (user === null) {
      return null;
    }

    // Username should not be updated!
    user.displayName = displayName ? displayName : user.displayName;
    user.password = password ? password : user.password;
    if (pfpFile !== undefined) {
      const pfpUrl = saveFile("pfps", pfpFile, generateUniqueId());
      user.pfp = pfpUrl;
    }

    await user.save();
    return user.toObject();
  } catch (e) {
    return null;
  }
}

async function remove(id) {
  try {
    const user = await User.findByIdAndDelete(id);
    if (user === null) {
      return false;
    }

    await videoService.removeByAuthorId(id);
    await commentService.removeByAuthorId(id);
    return true;
  } catch (e) {
    return false;
  }
}

module.exports = {
  findAll,
  findById,
  findByUsername,
  create,
  update,
  remove,
};
