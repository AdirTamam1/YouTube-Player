const videoModel = require("../models/videos");
const videoService = require("../services/videoService");
const suggestionsService = require("../services/suggestionsService");

// Get all videos
const getVideos = async (req, res) => {
  const videos = await videoService.findAll();
  res.status(200).json(videos);
};

const searchVideos = async (req, res) => {
  const query = req.body.query;
  
  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Query is required" });
  }
  
  const videos = await videoService.search(query);
  if (videos.length > 0) {
    res.status(200).json(videos);
  } else {
    res.status(404).json({ message: "No videos found" });
  }
};

// Get all videos by a specific user
const getUserVideos = async (req, res) => {
  const authorId = req.params.id;
  const videos = await videoService.videosByAuthorId(authorId);

  if (videos.length > 0) {
    res.status(200).json(videos);
  } else {
    res.status(404).json({ message: "No videos found for this user" });
  }
};

const addVideo = async (req, res) => {
  const authorId = req.params.id;
  const { title, description } = req.body;
  
  if (authorId !== req.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  if (!title || !description) {
    return res
    .status(400)
    .json({ error: "Title and description are required" });
  }

  if (!req.files) {
    return res.status(400).json({ error: "Video and thumbnail files are required" });
  }
  const videoFile = req.files.video;
  const thumbnailFile = req.files.thumbnail;
  if (!videoFile || !thumbnailFile) {
    return res
      .status(400)
      .json({ error: "Video and thumbnail files are required" });
  }

  try {
    const video = await videoService.create(
      title,
      description,
      authorId,
      // Video and thumbnail files are actually arrays, so we need to get the first element
      videoFile[0],
      thumbnailFile[0]
    );
    if (video === null) {
      return res.status(400).json({ error: "Could not create video" });
    }
    return res.status(201).json(video);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const updateViews = async (req, res) => {
  const videoId = req.params.pid;
  const video = await videoService.findById(videoId);

  if (!video) {
    return res.status(404).json({ error: "Video not found" });
  }

  const updatedVideo = await videoService.updateViews(videoId);
  if (updatedVideo === null) {
    return res
      .status(500)
      .json({ error: `Could not update views for video with id ${videoId}` });
  }

  // Make a request to the suggestions service
  if (req.userId) {
    try {
      await suggestionsService.updateViews(req.userId, videoId);
    } catch (error) {
      console.error(error);
    }
  }

  return res.status(200).json({ success: true });
};

const findVideoById = async (req, res) => {
  const id = req.params.pid;
  const video = await videoService.findById(id);

  if (video) {
    res.status(200).json(video);
  } else {
    res.status(404).json({ error: "Video not found" });
  }
};

const removeVideo = async (req, res) => {
  const videoId = req.params.pid;
  const authorId = req.params.id;

  if (!videoId || !authorId) {
    return res.status(400).json({ error: "id is required" });
  }

  const video = await videoService.findById(videoId);
  if (!video) {
    return res
      .status(404)
      .json({ error: `Video with id ${videoId} not found` });
  }
  if (video.authorId != authorId || authorId !== req.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const result = await videoService.remove(videoId);

  // Check the result of VideoService.remove()
  if (result === false) {
    return res
      .status(500)
      .json({ error: `Could not delete video with id ${videoId}` });
  } else {
    return res.status(200).json({ success: true });
  }
};

const updateVideo = async (req, res) => {
  const authorId = req.params.id;
  const videoId = req.params.pid;
  const { title, description } = req.body;

  // Check if required parameters are provided
  if (!authorId || !videoId) {
    return res
      .status(400)
      .json({ error: "Author ID and video ID are required" });
  }

  const video = await videoService.findById(videoId);
  if (!video) {
    return res
      .status(404)
      .json({ error: `Video with id ${videoId} not found` });
  }
  if (video.authorId != authorId || authorId !== req.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const updatedVideo = await videoService.update(videoId, title, description);

  if (updatedVideo === null) {
    return res
      .status(500)
      .json({ error: `Could not update video with id ${videoId}` });
  } else {
    return res.status(200).json({ success: true, updatedVideo });
  }
};

const getVideoSuggestions = async (req, res) => {
  const userId = req.userId;

  try {
    const suggestions = await suggestionsService.getSuggestions(userId);
    if (suggestions === null) {
      throw new Error("Could not get suggestions");
    }
    return res.status(200).json(suggestions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = {
  getVideos,
  searchVideos,
  getUserVideos,
  addVideo,
  updateViews,
  findVideoById,
  removeVideo,
  updateVideo,
  getVideoSuggestions,
};
