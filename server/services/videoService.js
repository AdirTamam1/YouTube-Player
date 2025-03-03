const Video = require("../models/videos");
const { saveFile } = require("./publicFileUtils");
const { generateUniqueId } = require("./idGenerator");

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
  // Save video and thumbnail files (not the video object! that is saved in the videos array)
  let thumbnailUrl;
  if (!thumbnailFile) {
    thumbnailFile = "thumbnails/placeholder.jpg";
  } else {
    thumbnailUrl = saveFile("thumbnails", thumbnailFile, generateUniqueId());
  }
  if (!videoFile) {
    return null;
  }
  const videoUrl = saveFile("videos", videoFile, generateUniqueId());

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
    const video = await Video.findById(id);
    if (video === null) {
      return null;
    }
    video.views += 1;
    return (await video.save()).toObject();
  }
  catch (e) {
    return null;
  }
}

async function remove(id) {
  try {
    return await Video.findByIdAndDelete(id);
  } catch (e) {
    return null;
  }
}

async function removeByAuthorId(authorId) {
  try {
    return await Video.deleteMany({ authorId });
  } catch (e) {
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
};
