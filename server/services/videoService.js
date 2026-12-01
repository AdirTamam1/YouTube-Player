const Video = require("../models/videos");
// The Comment model is required directly rather than through commentService,
// which already depends on this file; going through it would be a cycle.
const Comment = require("../models/comments");
const fileStore = require("./fileStore");

// Ships with the React build, so it is a static path and not a GridFS file.
const DEFAULT_THUMBNAIL = "/thumbnails/placeholder.png";

async function findAll() {
  const videos =  await Video.find();
  return videos.map((video) => video.toObject());
}

// Function to find a video by its ID
async function findById(id, model = false) {
  try {
    const video = await Video.findById(id);
    return video && !model ? video.toObject() : video;
  } catch (e) {
    return null;
  }
}

async function search(query) {
  return (await Video.find({ $text: { $search: query } })).map((video) => video.toObject());
}


async function videosByAuthorId(authorId) {
  try {
    return (await Video.find({ authorId })).map((video) => video.toObject());
  } catch (e) {
    return [];
  }
}

async function create(title, description, authorId, videoFile, thumbnailFile) {
  if (!videoFile) {
    return null;
  }

  // The previous version assigned the fallback to `thumbnailFile` instead of
  // `thumbnailUrl`, leaving `thumbnail` undefined and failing the schema's
  // required check — and it pointed at placeholder.jpg while the file on disk
  // is placeholder.png.
  const thumbnailUrl = thumbnailFile
    ? await fileStore.saveUpload(thumbnailFile, { folder: "thumbnails" })
    : DEFAULT_THUMBNAIL;

  const videoUrl = await fileStore.saveUpload(videoFile, { folder: "videos" });

  const video = new Video({
    title,
    description,
    authorId,
    video: videoUrl,
    thumbnail: thumbnailUrl,
  });

  return (await video.save()).toObject();
}

async function update(id, title, description) {
  try {
    const video = await Video.findById(id);

    if (video === null) {
      return null;
    }

    video.title = title ? title : video.title;
    video.description = description ? description : video.description;

    return (await video.save()).toObject();
  } catch (e) {
    return null;
  }
}

async function updateViews(id) {
  try {
    // $inc in a single atomic operation, rather than read-modify-write, so two
    // simultaneous viewers cannot overwrite each other's increment.
    const video = await Video.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    );
    return video ? video.toObject() : null;
  }
  catch (e) {
    return null;
  }
}

async function remove(id) {
  try {
    const video = await Video.findByIdAndDelete(id);
    if (!video) {
      return null;
    }

    // Clean up everything the video owned, otherwise deleted videos leave
    // their files and comments behind, consuming the Atlas storage quota.
    await Promise.all([
      fileStore.deleteFile(video.video),
      fileStore.deleteFile(video.thumbnail),
      Comment.deleteMany({ videoId: id }),
    ]);

    return video;
  } catch (e) {
    console.error("Error removing video:", e.message);
    return null;
  }
}

async function removeByAuthorId(authorId) {
  try {
    const videos = await Video.find({ authorId });

    for (const video of videos) {
      await remove(video._id);
    }

    return true;
  } catch (e) {
    console.error("Error removing videos by author:", e.message);
    return false;
  }
}

module.exports = {
  findAll,
  search,
  findById,
  create,
  update,
  remove,
  updateViews,
  videosByAuthorId,
  removeByAuthorId,
  DEFAULT_THUMBNAIL,
};
