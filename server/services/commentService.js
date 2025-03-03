const Comment = require("../models/comments");
const videoService = require("./videoService");

async function findAll(videoId) {
  try {
    const video = await videoService.findById(videoId, (populate = true));
    if (video === null) {
      return [];
    }
    await video.populate("comments");
    return video.comments.map((comment) => comment.toObject());
  } catch (e) {
    return [];
  }
}

async function findById(videoId, commentId, model = false) {
  try {
    const video = await videoService.findById(videoId);

    if (video === null) {
      return null;
    }

    const comment = await Comment.findById(commentId);

    return model ? comment : comment.toObject();
  } catch (e) {
    return null;
  }
}

async function create(videoId, authorId, text) {
  try {
    const video = await videoService.findById(videoId, (model = true));
    if (video === null) {
      return null;
    }

    const comment = new Comment({
      authorId,
      videoId,
      text,
    });

    await comment.save();
    video.comments.push(comment);
    await video.save();

    return comment.toObject();
  } catch (e) {
    return null;
  }
}

async function update(videoId, commentId, text) {
  try {
    const comment = await findById(videoId, commentId, model = true);
    if (comment === null) {
      return null;
    }

    comment.text = text ? text : comment.text;
    return (await comment.save()).toObject();
  } catch (e) {
    return null;
  }
}

async function remove(videoId, commentId) {
  try {
    const video = videoService.findById(videoId);
    if (video === null) {
      return false;
    }

    return (await Comment.findByIdAndDelete(commentId)).toObject();
  } catch (e) {
    return null;
  }
}

async function removeByAuthorId(authorId) {
  try {
    const deleted = await Comment.deleteMany({ authorId });

    for (const comment of deleted) {
      const video = await videoService.findById(comment.videoId);
      video.comments.pull(comment);
      await video.save();
    }

    return deleted.toObject();
  } catch (e) {
    return false;
  }
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  removeByAuthorId,
};
