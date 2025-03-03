const CommentService = require("../services/commentService");
const VideoService = require("../services/videoService");

// Add a comment to a video
const addCommentToVideo = async (req, res) => {
  const authorId = req.params.id;
  const videoId = req.params.pid;
  const { text } = req.body;

  if (!text || typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({ error: "Invalid text provided in the body" });
  }

  // Call CommentService.create to add a new comment
  const newComment = await CommentService.create(videoId, req.userId, text);

  // Check if newComment is null, indicating videoId was not found
  if (!newComment) {
    return res.status(404).json({ error: "Video not found" });
  }

  // Return success status without returning the comment
  return res.status(201).json(newComment);
};

// Remove a comment from a video
const removeCommentFromVideo = async (req, res) => {
  const videoId = req.params.pid;
  const commentId = req.params.cid;

  const comment = await CommentService.findById(videoId, commentId);
  if (comment === null) {
    return res.status(404).json({ error: "Comment not found" });
  }
  // Check if the comment author is the same as the user
  if (comment.authorId != req.userId) {
    return res
      .status(403)
      .json({ error: "You are not authorized to delete this comment" });
  }

  // Call CommentService.remove to remove the comment
  const result = await CommentService.remove(videoId, commentId);

  // Check if result is false, indicating videoId or commentId was not found
  if (!result) {
    return res.status(404).json({ error: "Video or comment not found" });
  }

  // Return success status without returning the removed comment
  return res.status(200).json({ success: true });
};

// Update a comment on a video
const updateCommentToVideo = async (req, res) => {
  const { text } = req.body;
  const videoId = req.params.pid;
  const commentId = req.params.cid;

  const comment = await CommentService.findById(videoId, commentId);
  if (comment === null) {
    return res.status(404).json({ error: "Comment not found" });
  } 
  // Check if the comment author is the same as the user
  if (comment.authorId != req.userId) {
    return res
      .status(403)
      .json({ error: "You are not authorized to modify this comment" });
  }

  if (text === undefined) {
    return res.status(400).json({ error: "Invalid text in the body" });
  }

  // Call CommentService.update to update the comment
  const updatedComment = await CommentService.update(videoId, commentId, text);

  // Check if updatedComment is null, indicating videoId or commentId was not found
  if (updatedComment === null) {
    return res.status(404).json({ error: "Video or comment not found" });
  }

  // Return success status without returning the updated comment
  return res.status(200).json(updatedComment);
};

const getCommentsFromVideo = async (req, res) => {
  const videoId = req.params.pid;
  const comments = await CommentService.findAll(videoId);
  if (comments === null) {
    return res.status(404).json({ error: "Video not found" });
  }
  return res.status(200).json(comments);
};

const findCommentById = async (req, res) => {
  const videoId = req.params.pid;
  const commentId = req.params.cid;
  const comment = await CommentService.findById(videoId, commentId);
  if (comment === null) {
    return res.status(404).json({ error: "Comment not found" });
  }
  return res.status(200).json(comment);
};

module.exports = {
  addCommentToVideo,
  removeCommentFromVideo,
  updateCommentToVideo,
  getCommentsFromVideo,
  findCommentById,
};
