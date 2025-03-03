const express = require("express");
const router = express.Router();
const videoController = require('../controllers/videoController');
const usersRouter = require("./users");
const { checkLogin } = require("../controllers/auth");

// API routes (Check Jira Epic names for routes)
router.use("/users", usersRouter);
router.use("/tokens", require("./tokens"));
router.get('/videos', checkLogin, videoController.getVideoSuggestions);
// Using post to send search query in body
router.post('/videos/search', videoController.searchVideos);

module.exports = router;
