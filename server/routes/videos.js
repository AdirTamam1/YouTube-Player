const express = require('express');
const router = express.Router({ mergeParams: true });
const videoController = require('../controllers/videoController');
const { requireLogin, checkLogin } = require('../controllers/auth');
const { parseJson, upload, deleteTempFiles} = require('../controllers/tempFiles');

const uploadVideoAndThumbnail = upload.fields([
  { name: "video", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

router.get('/', videoController.getUserVideos);
router.post('/', requireLogin, uploadVideoAndThumbnail, parseJson, async (req, res) => {
  await videoController.addVideo(req, res);
  await deleteTempFiles(req, res);
});

router.post('/:pid', checkLogin, videoController.updateViews);
router.get('/:pid', videoController.findVideoById); 
router.put('/:pid', requireLogin, videoController.updateVideo); 
router.patch('/:pid', requireLogin, videoController.updateVideo); 
router.delete('/:pid', requireLogin, videoController.removeVideo); 
router.use("/:pid/comments", require("./comments"));

module.exports = router;
