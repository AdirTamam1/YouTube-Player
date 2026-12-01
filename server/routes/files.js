const express = require("express");
const router = express.Router();
const fileStore = require("../services/fileStore");

/**
 * Serves a file out of GridFS.
 *
 * Implements HTTP range requests (RFC 7233), which is not optional for video:
 * without a 206 response the browser cannot seek, so dragging the progress bar
 * does nothing and Safari refuses to play the file at all.
 */
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  let file;
  try {
    file = await fileStore.findFileById(id);
  } catch (error) {
    console.error("Error looking up stored file:", error);
    return res.status(500).json({ error: "Could not read file" });
  }

  if (!file) {
    return res.status(404).json({ error: "File not found" });
  }

  const total = file.length;
  const contentType = file.contentType || "application/octet-stream";

  // Stored files are immutable: a new upload always gets a new id, so this can
  // be cached hard. That keeps repeat views off the database entirely.
  res.set({
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: `"${file._id}"`,
  });

  if (req.headers["if-none-match"] === `"${file._id}"`) {
    return res.status(304).end();
  }

  const rangeHeader = req.headers.range;

  // No Range header: send the whole file.
  if (!rangeHeader) {
    res.set("Content-Length", total);
    if (req.method === "HEAD") return res.end();

    return fileStore
      .openDownloadStream(id)
      .on("error", (error) => {
        console.error("Error streaming file:", error);
        res.destroy();
      })
      .pipe(res);
  }

  const range = parseRange(rangeHeader, total);
  if (!range) {
    return res.status(416).set("Content-Range", `bytes */${total}`).end();
  }

  const { start, end } = range;

  res.status(206).set({
    "Content-Range": `bytes ${start}-${end}/${total}`,
    "Content-Length": end - start + 1,
  });

  if (req.method === "HEAD") return res.end();

  // GridFS treats `end` as exclusive, the Content-Range header as inclusive.
  return fileStore
    .openDownloadStream(id, { start, end: end + 1 })
    .on("error", (error) => {
      console.error("Error streaming file range:", error);
      res.destroy();
    })
    .pipe(res);
});

/**
 * Parses a single byte range. Returns null when the header is malformed or
 * unsatisfiable, which the caller turns into a 416.
 *
 * Multi-range requests ("bytes=0-99,200-299") are intentionally unsupported;
 * browsers do not use them for media playback, and a server is allowed to
 * answer with the full representation instead.
 */
function parseRange(header, total) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!match) return null;

  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") return null;

  let start;
  let end;

  if (rawStart === "") {
    // Suffix range: "bytes=-500" means the final 500 bytes.
    const suffixLength = Number(rawEnd);
    if (suffixLength === 0) return null;
    start = Math.max(0, total - suffixLength);
    end = total - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === "" ? total - 1 : Math.min(Number(rawEnd), total - 1);
  }

  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (start > end || start >= total) return null;

  return { start, end };
}

module.exports = router;
