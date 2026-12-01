const bcrypt = require("bcryptjs");
const User = require("../models/users");
const videoService = require("./videoService");
const commentService = require("./commentService");
const fileStore = require("./fileStore");

const SALT_ROUNDS = 10;

// Ships with the React build, so it is a static path and not a GridFS file.
const DEFAULT_PFP = "/pfps/placeholder.jpg";

async function hashPassword(plaintext) {
  return bcrypt.hash(plaintext, SALT_ROUNDS);
}

async function verifyPassword(plaintext, hash) {
  if (typeof plaintext !== "string" || typeof hash !== "string") return false;
  try {
    return await bcrypt.compare(plaintext, hash);
  } catch (error) {
    return false;
  }
}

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

  const pfpUrl = pfpFile
    ? await fileStore.saveUpload(pfpFile, { folder: "pfps" })
    : DEFAULT_PFP;

  const user = new User({
    username,
    displayName,
    password: await hashPassword(password),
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

    if (password) {
      user.password = await hashPassword(password);
    }

    if (pfpFile) {
      const previousPfp = user.pfp;
      user.pfp = await fileStore.saveUpload(pfpFile, { folder: "pfps" });
      // Don't leave the replaced picture behind as an orphan in GridFS.
      // A no-op when the previous value was the static placeholder.
      await fileStore.deleteFile(previousPfp);
    }

    await user.save();
    return user.toObject();
  } catch (e) {
    console.error("Error updating user:", e.message);
    return null;
  }
}

async function remove(id) {
  try {
    const user = await User.findById(id);
    if (user === null) {
      return false;
    }

    // Comments first: they are looked up by author and detached from their
    // videos, so this has to happen before the videos are deleted.
    await commentService.removeByAuthorId(id);
    await videoService.removeByAuthorId(id);

    await fileStore.deleteFile(user.pfp);
    await User.findByIdAndDelete(id);

    return true;
  } catch (e) {
    console.error("Error removing user:", e.message);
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
  hashPassword,
  verifyPassword,
  DEFAULT_PFP,
};
