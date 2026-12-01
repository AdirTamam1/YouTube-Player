const path = require("path");
const express = require("express");
const router = express.Router();

const apiRouter = require("./api");

router.use("/api", apiRouter);

// Uploaded videos, thumbnails and profile pictures, streamed out of GridFS.
router.use("/files", require("./files"));

// Everything else falls through to the React app so client-side routes such as
// /watch/:videoId survive a page refresh. Must stay last.
router.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "build", "index.html"), (error) => {
    if (error) {
      res.status(404).json({
        error: "Frontend build not found. Run `npm run build` in the server directory.",
      });
    }
  });
});

module.exports = router;
