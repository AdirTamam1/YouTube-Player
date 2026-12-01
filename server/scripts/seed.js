/**
 * Seeds the database with a demo account and a few videos, so a freshly
 * deployed app is not an empty page for whoever opens the link.
 *
 * Safe to run more than once: it skips anything that already exists.
 *
 *   npm run seed
 *
 * The seeded videos point at the sample files that ship inside the React build
 * (/videos/cat.mp4 and /videos/sunset.mp4), so they cost nothing against the
 * 512MB Atlas free tier. Uploads made through the app go to GridFS as usual.
 */
const config = require("../config/env").load();
const mongoose = require("mongoose");
const connectToDatabase = require("../db/connection");
const { initBucket } = require("../services/fileStore");

const User = require("../models/users");
const Video = require("../models/videos");
const Comment = require("../models/comments");
const userService = require("../services/userService");

const DEMO_USERS = [
  {
    username: "demo",
    displayName: "Demo User",
    password: process.env.SEED_DEMO_PASSWORD || "demo1234",
  },
  {
    username: "naturefan",
    displayName: "Nature Fan",
    password: process.env.SEED_DEMO_PASSWORD || "demo1234",
  },
];

const DEMO_VIDEOS = [
  {
    owner: "demo",
    title: "A cat being a cat",
    description:
      "Sample clip bundled with the project. Uploaded videos are streamed from MongoDB GridFS with HTTP range support, so seeking works.",
    video: "/videos/cat.mp4",
    thumbnail: "/thumbnails/pic1.jpeg",
    views: 128,
  },
  {
    owner: "naturefan",
    title: "Sunset timelapse",
    description:
      "Another bundled sample. Try logging in as demo / demo1234 to comment, or register your own account and upload something.",
    video: "/videos/sunset.mp4",
    thumbnail: "/thumbnails/sunset.jpg",
    views: 342,
  },
];

const DEMO_COMMENTS = [
  { video: "A cat being a cat", author: "naturefan", text: "Classic." },
  { video: "Sunset timelapse", author: "demo", text: "The colours on this are great." },
];

async function main() {
  await connectToDatabase({ uri: config.mongoUri, dbName: config.dbName });
  initBucket();

  const usersByName = {};

  for (const spec of DEMO_USERS) {
    let user = await User.findOne({ username: spec.username });
    if (user) {
      console.log(`User "${spec.username}" already exists, skipping.`);
    } else {
      user = new User({
        username: spec.username,
        displayName: spec.displayName,
        password: await userService.hashPassword(spec.password),
        pfp: userService.DEFAULT_PFP,
        subscribers: Math.floor(Math.random() * 900) + 100,
      });
      await user.save();
      console.log(`Created user "${spec.username}" (password: ${spec.password})`);
    }
    usersByName[spec.username] = user;
  }

  const videosByTitle = {};

  for (const spec of DEMO_VIDEOS) {
    let video = await Video.findOne({ title: spec.title });
    if (video) {
      // Bring an existing demo video back in line with the spec above, so
      // re-running the seed picks up a changed thumbnail or description
      // instead of silently leaving the old one in place.
      const changes = [];
      if (video.thumbnail !== spec.thumbnail) changes.push("thumbnail");
      if (video.description !== spec.description) changes.push("description");

      if (changes.length > 0) {
        video.thumbnail = spec.thumbnail;
        video.description = spec.description;
        await video.save();
        console.log(`Updated ${changes.join(" and ")} for "${spec.title}"`);
      } else {
        console.log(`Video "${spec.title}" already up to date, skipping.`);
      }
    } else {
      video = new Video({
        title: spec.title,
        description: spec.description,
        authorId: usersByName[spec.owner]._id,
        video: spec.video,
        thumbnail: spec.thumbnail,
        views: spec.views,
      });
      await video.save();
      console.log(`Created video "${spec.title}"`);
    }
    videosByTitle[spec.title] = video;
  }

  for (const spec of DEMO_COMMENTS) {
    const video = videosByTitle[spec.video];
    const author = usersByName[spec.author];
    if (!video || !author) continue;

    const existing = await Comment.findOne({ videoId: video._id, text: spec.text });
    if (existing) {
      console.log("Comment already exists, skipping.");
      continue;
    }

    const comment = new Comment({
      text: spec.text,
      authorId: author._id,
      videoId: video._id,
    });
    await comment.save();

    video.comments.push(comment._id);
    await video.save();
    console.log(`Added comment on "${spec.video}"`);
  }

  console.log("\nSeed complete.");
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(async (error) => {
  console.error(`\nSeed failed.\n  ${error.message}\n`);
  try {
    await mongoose.disconnect();
  } catch (_) {
    /* ignore */
  }
  process.exit(1);
});
