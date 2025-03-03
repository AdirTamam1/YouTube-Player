const multer = require("multer");
const fs = require("fs").promises;

const upload = multer({
  dest: "./temp/",
  limits: { fileSize: 100_000_000 },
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
 * Deletes temporary files uploaded by multer.
 * 
 * The proper way to use this middleware is to create an inline function that
 * calls the controller function and then calls this function. (See ../routes/userRoutes.js)
 */
async function deleteTempFiles(req, res) {
  try {
    if (req.files) {
      await Promise.all(Object.values(req.files).map((fileArray) => {
        fileArray.map((file) => {
          fs.unlink(file.path, (err) => {
            if (err) {
              console.error("Error deleting temp file:", err);
            }
          }
      )})}));
    } else if (req.file) {
      await fs.unlink(req.file.path, (err) => {
        if (err) {
          console.error("Error deleting temp file:", err);
        }
      });
    }
  } catch (error) {
    console.error('Error deleting temporary files:', error);
  }
}

module.exports = {
  upload,
  parseJson,
  deleteTempFiles,
};
