const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { generateUniqueId } = require("./idGenerator");

// Using mongoose's bundled driver rather than adding `mongodb` as a direct
// dependency guarantees the GridFS API matches the connection mongoose opened.
const { GridFSBucket } = mongoose.mongo;
const { ObjectId } = mongoose.Types;

const BUCKET_NAME = "uploads";
const FILE_ROUTE_PREFIX = "/files";

let bucket = null;

/**
 * Must be called once, after the database connection is open.
 *
 * All binary uploads (videos, thumbnails, profile pictures) live in MongoDB
 * via GridFS. The previous implementation wrote them to the server's local
 * disk inside the React build folder, which cannot work on a host: the
 * filesystem is either read-only (Vercel) or wiped on every restart and
 * redeploy (Render/Railway free tiers), so uploads became dead links.
 *
 * Everything file-related is behind this module, so swapping GridFS for S3 or
 * Cloudinary later means editing this one file.
 */
function initBucket() {
  if (!mongoose.connection || !mongoose.connection.db) {
    throw new Error("initBucket() called before the database connection was open");
  }
  bucket = new GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });
  return bucket;
}

function getBucket() {
  if (!bucket) {
    throw new Error("File store is not initialised. Call initBucket() after connecting to MongoDB.");
  }
  return bucket;
}

/**
 * Streams a multer temp file into GridFS.
 *
 * Returns the public URL the client should use, e.g. "/files/652f1a...".
 * Relative on purpose: the same Express server serves the React build, so the
 * URL resolves correctly whatever domain the app ends up on.
 */
function saveUpload(file, { folder }) {
  if (!file || !file.path) {
    return Promise.reject(new Error("saveUpload() requires a multer file with a path"));
  }

  const extension = path.extname(file.originalname || "");
  const filename = `${folder}/${generateUniqueId()}${extension}`;

  return new Promise((resolve, reject) => {
    const uploadStream = getBucket().openUploadStream(filename, {
      contentType: file.mimetype || "application/octet-stream",
      metadata: {
        folder,
        originalName: file.originalname,
        uploadedAt: new Date(),
      },
    });

    fs.createReadStream(file.path)
      .on("error", reject)
      .pipe(uploadStream)
      .on("error", reject)
      .on("finish", () => resolve(`${FILE_ROUTE_PREFIX}/${uploadStream.id}`));
  });
}

/**
 * Extracts a GridFS id from a stored URL.
 *
 * Returns null for the static placeholders ("/pfps/placeholder.jpg"), which
 * ship with the React build and must never be deleted.
 */
function parseFileId(url) {
  if (typeof url !== "string") return null;
  if (!url.startsWith(`${FILE_ROUTE_PREFIX}/`)) return null;

  const id = url.slice(FILE_ROUTE_PREFIX.length + 1);
  return ObjectId.isValid(id) ? id : null;
}

/**
 * Deletes a stored file. Safe to call with a placeholder URL or garbage, so
 * callers deleting a video or user do not each need to guard.
 */
async function deleteFile(url) {
  const id = parseFileId(url);
  if (!id) return false;

  try {
    await getBucket().delete(new ObjectId(id));
    return true;
  } catch (error) {
    // Already gone is not a failure worth propagating to the caller.
    console.warn(`Could not delete stored file ${url}: ${error.message}`);
    return false;
  }
}

async function findFileById(id) {
  if (!ObjectId.isValid(id)) return null;
  const files = await getBucket().find({ _id: new ObjectId(id) }).limit(1).toArray();
  return files.length > 0 ? files[0] : null;
}

function openDownloadStream(id, options) {
  return getBucket().openDownloadStream(new ObjectId(id), options);
}

module.exports = {
  BUCKET_NAME,
  FILE_ROUTE_PREFIX,
  initBucket,
  getBucket,
  saveUpload,
  parseFileId,
  deleteFile,
  findFileById,
  openDownloadStream,
};
