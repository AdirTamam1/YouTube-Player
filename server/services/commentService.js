const Comment = require("../models/comments");
const Video = require("../models/videos");
const videoService = require("./videoService");

async function findAll(videoId) {
  try {
    // `true` asks findById for the mongoose document rather than a plain
    // object, because populate() only exists on the document.
    const video = await videoService.findById(videoId, true);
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

    // Previously called .toObject() unconditionally, which threw a TypeError
    // on a comment id that does not exist instead of returning null.
    if (!comment) {
      return null;
    }

    return model ? comment : comment.toObject();
  } catch (e) {
    return null;
  }
}

async function create(videoId, authorId, text) {
  try {
    const video = await videoService.findById(videoId, true);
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
    console.error("Error creating comment:", e.message);
    return null;
  }
}

async function update(videoId, commentId, text) {
  try {
    const comment = await findById(videoId, commentId, true);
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
    // The previous version was missing an await here, so `video` was a pending
    // promise and the null check could never fire.
    const video = await videoService.findById(videoId);
    if (video === null) {
      return false;
    }

    const comment = await Comment.findByIdAndDelete(commentId);
    if (!comment) {
      return false;
    }

    // Keep the video's comments array consistent with the collection.
    await Video.updateOne({ _id: videoId }, { $pull: { comments: comment._id } });

    return comment.toObject();
  } catch (e) {
    console.error("Error removing comment:", e.message);
    return false;
  }
}

async function removeByAuthorId(authorId) {
  try {
    // deleteMany returns { acknowledged, deletedCount } — not an array of the
    // deleted documents. The previous version iterated that result object and
    // called .toObject() on it, so deleting an account always threw.
    const comments = await Comment.find({ authorId }).select("_id videoId");

    if (comments.length === 0) {
      return true;
    }

    await Promise.all(
      comments
        .filter((comment) => comment.videoId)
        .map((comment) =>
          Video.updateOne(
            { _id: comment.videoId },
            { $pull: { comments: comment._id } }
          )
        )
    );

    await Comment.deleteMany({ authorId });
    return true;
  } catch (e) {
    console.error("Error removing comments by author:", e.message);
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
