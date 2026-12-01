const fs = require("fs").promises;
const fsSync = require("fs");
const os = require("os");
const path = require("path");
const multer = require("multer");

// Uploads land here briefly, then stream into GridFS and are deleted.
// Under the OS temp directory rather than the project folder, because a host's
// project directory can be read-only while the temp directory never is.
const TEMP_DIR = process.env.UPLOAD_TEMP_DIR || path.join(os.tmpdir(), "youtube-clone-uploads");

const MAX_UPLOAD_BYTES = (Number(process.env.MAX_UPLOAD_MB) || 25) * 1024 * 1024;

// An explicit diskStorage rather than multer's `dest` shorthand: the behaviour
// is identical across multer 1.x and 2.x, and it lets us create the directory.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      fsSync.mkdirSync(TEMP_DIR, { recursive: true });
      cb(null, TEMP_DIR);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

/**
 * Middleware to parse JSON data from the body after multer has processed the files.
 *
 * Multer places text fields in `req.body` and files in `req.files` or `req.file`.
 * Assumes the client sends JSON data as a text in a field named "json".
 * This middleware parses the JSON and adds it to `req.body`.
 * Use this middleware after multer upload middleware and before your controller.
 */
async function parseJson(req, res, next) {
  // If there is no body, set it to an empty object
  if (!req.body) {
    req.body = {};
    return next();
  }
  // If the body is already a parsed JSON (via bodyParser), move on
  if (typeof req.body === "object" && !req.body.json) {
    return next();
  }
  // Assume the body is a string and try to parse it
  try {
    req.body = JSON.parse(req.body.json);
  } catch (error) {
    console.error("Failed to parse JSON", error);
    return res.status(400).json({ message: "Invalid JSON" });
  }
  next();
}

/**
 * Deletes the temporary files multer wrote for this request.
 *
 * Called after the controller has streamed them into GridFS. Previously this
 * mixed `fs.promises.unlink` with callback arguments, which the promise API
 * ignores, so the awaits did not actually wait and errors went unreported.
 */
async function deleteTempFiles(req) {
  const paths = [];

  if (req.files) {
    // upload.fields() gives { fieldname: [file, ...] }, upload.array() an array.
    const groups = Array.isArray(req.files) ? req.files : Object.values(req.files).flat();
    for (const file of groups) {
      if (file && file.path) paths.push(file.path);
    }
  }

  if (req.file && req.file.path) {
    paths.push(req.file.path);
  }

  await Promise.all(
    paths.map(async (filePath) => {
      try {
        await fs.unlink(filePath);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error(`Error deleting temp file ${filePath}:`, error.message);
        }
      }
    })
  );
}

module.exports = {
  upload,
  parseJson,
  deleteTempFiles,
  TEMP_DIR,
  MAX_UPLOAD_BYTES,
};
