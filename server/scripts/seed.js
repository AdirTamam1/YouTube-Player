/**
 * Seeds the database with a realistic demo dataset: 5 creators, 2 videos each,
 * 3 comments per video.
 *
 *   npm run seed              add anything missing, leave existing data alone
 *   npm run seed -- --reset   wipe users/videos/comments first, then seed
 *
 * --reset deletes every user, video and comment, plus every uploaded file in
 * GridFS. It cannot be undone. Use it when you want the demo back to a known
 * state; use the plain form when you just want to top up.
 *
 * The videos point at clips bundled in the React build (/videos/clip-*.mp4),
 * so they cost nothing against the 512MB Atlas free tier. Files uploaded
 * through the app itself still go to GridFS as normal.
 */
const config = require("../config/env").load();
const mongoose = require("mongoose");
const connectToDatabase = require("../db/connection");
const { initBucket, getBucket } = require("../services/fileStore");

const User = require("../models/users");
const Video = require("../models/videos");
const Comment = require("../models/comments");
const userService = require("../services/userService");

const PASSWORD = process.env.SEED_DEMO_PASSWORD || "demo1234";

const USERS = [
  { username: "demo", displayName: "Demo User", subscribers: 1240 },
  { username: "catlover", displayName: "Mia Katz", subscribers: 8630 },
  { username: "pixelpaws", displayName: "Noa Bar", subscribers: 412 },
  { username: "tamarcodes", displayName: "Tamar Levi", subscribers: 2075 },
  { username: "naturefan", displayName: "Nature Fan", subscribers: 15400 },
];

// daysAgo keeps the "x days ago" labels looking natural instead of every
// video claiming to have been posted in the same second.
const VIDEOS = [
  {
    owner: "demo",
    title: "Morning stretch",
    description:
      "She does this every single morning in exactly the same spot. Filmed on a phone, no editing.",
    clip: "clip-cat-01",
    views: 1832,
    likes: 96,
    daysAgo: 2,
  },
  {
    owner: "demo",
    title: "Nap interrupted",
    description: "Sorry. I said sorry. She has not forgiven me.",
    clip: "clip-cat-02",
    views: 940,
    likes: 51,
    daysAgo: 9,
  },
  {
    owner: "catlover",
    title: "Chasing the laser dot",
    description:
      "Twelve years old and still falls for it every time. Never gets old for either of us.",
    clip: "clip-cat-03",
    views: 24150,
    likes: 1870,
    daysAgo: 1,
  },
  {
    owner: "catlover",
    title: "Zoomies at 3am",
    description:
      "This is why I don't sleep. Posting it so you can all suffer with me.",
    clip: "clip-cat-04",
    views: 51200,
    likes: 4310,
    daysAgo: 5,
  },
  {
    owner: "pixelpaws",
    title: "The cardboard box situation",
    description:
      "Bought her a bed. Bought her toys. She has chosen a box that a kettle came in.",
    clip: "clip-cat-05",
    views: 3105,
    likes: 288,
    daysAgo: 3,
  },
  {
    owner: "pixelpaws",
    title: "Window watching",
    description: "Twenty minutes of intense surveillance. One bird. No action taken.",
    clip: "clip-cat-06",
    views: 877,
    likes: 64,
    daysAgo: 14,
  },
  {
    owner: "tamarcodes",
    title: "Belly rubs, briefly tolerated",
    description: "You get about four seconds. Use them wisely.",
    clip: "clip-cat-07",
    views: 6420,
    likes: 530,
    daysAgo: 6,
  },
  {
    owner: "tamarcodes",
    title: "Judging you silently",
    description: "No notes. No context. Just the stare.",
    clip: "clip-cat-08",
    views: 12980,
    likes: 1124,
    daysAgo: 11,
  },
  {
    owner: "naturefan",
    title: "Sunset over the bay",
    description:
      "Shot from the same spot I've been going to for years. The clouds did something special this time.",
    clip: "clip-sunset-01",
    views: 18740,
    likes: 1655,
    daysAgo: 4,
  },
  {
    owner: "naturefan",
    title: "Golden hour timelapse",
    description: "Roughly forty minutes compressed down to a few seconds.",
    clip: "clip-sunset-02",
    views: 9330,
    likes: 812,
    daysAgo: 8,
  },
];

// Three per video, written by someone other than the uploader.
const COMMENTS = {
  "Morning stretch": [
    ["catlover", "The little shake at the end gets me every time."],
    ["naturefan", "Mine does this too, same spot by the radiator."],
    ["tamarcodes", "Genuinely the best part of my morning, thank you."],
  ],
  "Nap interrupted": [
    ["pixelpaws", "That look is pure betrayal."],
    ["catlover", "You are not forgiven. Nobody is forgiven."],
    ["naturefan", "The slow blink of disappointment."],
  ],
  "Chasing the laser dot": [
    ["demo", "Twelve years old?! She moves like a kitten."],
    ["tamarcodes", "The commitment to a dot that does not exist is inspiring."],
    ["pixelpaws", "Mine lost interest at two. Yours is built different."],
  ],
  "Zoomies at 3am": [
    ["demo", "I felt this in my soul at 3am last night."],
    ["naturefan", "The acoustics of a cat hitting a hallway at full speed."],
    ["tamarcodes", "Posting this at 3am would have been funnier."],
  ],
  "The cardboard box situation": [
    ["catlover", "The kettle box specifically. It had to be that one."],
    ["demo", "I have spent so much money to be defeated by cardboard."],
    ["naturefan", "If it fits, the bed was always a waste of money."],
  ],
  "Window watching": [
    ["tamarcodes", "Twenty minutes of surveillance, zero arrests."],
    ["catlover", "The tail flick means she was planning something."],
    ["demo", "Bird is fine. Cat is devastated."],
  ],
  "Belly rubs, briefly tolerated": [
    ["pixelpaws", "Four seconds is generous, honestly."],
    ["naturefan", "The trap. It is always a trap."],
    ["catlover", "You got three and a half and you know it."],
  ],
  "Judging you silently": [
    ["demo", "I have never felt so seen by an animal."],
    ["pixelpaws", "No notes needed. The stare said everything."],
    ["naturefan", "This is my new desktop background."],
  ],
  "Sunset over the bay": [
    ["demo", "The colours on this are unreal. What time did you shoot it?"],
    ["catlover", "Years of going back to the same spot clearly paid off."],
    ["tamarcodes", "That band of cloud right on the horizon. Lovely."],
  ],
  "Golden hour timelapse": [
    ["pixelpaws", "Forty minutes into a few seconds and it still feels slow in a good way."],
    ["demo", "The water changing colour at the end is the best bit."],
    ["catlover", "Makes me want to drive somewhere with a view."],
  ],
};

function daysAgoDate(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  // Spread them through the day so they don't all share a timestamp.
  d.setHours(9 + (days % 10), (days * 7) % 60, 0, 0);
  return d;
}

async function reset() {
  console.log("--reset: clearing users, videos, comments and stored files\n");

  const [u, v, c] = await Promise.all([
    User.deleteMany({}),
    Video.deleteMany({}),
    Comment.deleteMany({}),
  ]);
  console.log(`  removed ${u.deletedCount} user(s), ${v.deletedCount} video(s), ${c.deletedCount} comment(s)`);

  const bucket = getBucket();
  const files = await bucket.find({}).toArray();
  for (const file of files) {
    await bucket.delete(file._id);
  }
  console.log(`  removed ${files.length} stored file(s) from GridFS\n`);
}

async function main() {
  const doReset = process.argv.includes("--reset");

  await connectToDatabase({ uri: config.mongoUri, dbName: config.dbName });
  initBucket();

  if (doReset) {
    await reset();
  }

  // --- users ---------------------------------------------------------------
  const usersByName = {};
  const hashed = await userService.hashPassword(PASSWORD);

  for (const spec of USERS) {
    let user = await User.findOne({ username: spec.username });
    if (user) {
      let changed = false;
      const pfp = `/pfps/${spec.username}.jpg`;
      if (user.pfp !== pfp) { user.pfp = pfp; changed = true; }
      if (user.displayName !== spec.displayName) { user.displayName = spec.displayName; changed = true; }
      if (changed) {
        await user.save();
        console.log(`Updated user "${spec.username}"`);
      } else {
        console.log(`User "${spec.username}" already up to date`);
      }
    } else {
      user = new User({
        username: spec.username,
        displayName: spec.displayName,
        password: hashed,
        pfp: `/pfps/${spec.username}.jpg`,
        subscribers: spec.subscribers,
      });
      await user.save();
      console.log(`Created user "${spec.username}" (password: ${PASSWORD})`);
    }
    usersByName[spec.username] = user;
  }

  // --- videos --------------------------------------------------------------
  const videosByTitle = {};

  for (const spec of VIDEOS) {
    const author = usersByName[spec.owner];
    let video = await Video.findOne({ title: spec.title });

    const fields = {
      description: spec.description,
      video: `/videos/${spec.clip}.mp4`,
      thumbnail: `/thumbnails/${spec.clip}.jpg`,
      views: spec.views,
      likes: spec.likes,
      date: daysAgoDate(spec.daysAgo),
    };

    if (video) {
      Object.assign(video, fields);
      video.authorId = author._id;
      await video.save();
      console.log(`Updated video "${spec.title}"`);
    } else {
      video = new Video({ title: spec.title, authorId: author._id, ...fields });
      await video.save();
      console.log(`Created video "${spec.title}" (${spec.owner})`);
    }
    videosByTitle[spec.title] = video;
  }

  // --- comments ------------------------------------------------------------
  let added = 0;

  for (const [title, entries] of Object.entries(COMMENTS)) {
    const video = videosByTitle[title];
    if (!video) continue;

    for (let i = 0; i < entries.length; i++) {
      const [authorName, text] = entries[i];
      const author = usersByName[authorName];
      if (!author) continue;

      const existing = await Comment.findOne({ videoId: video._id, text });
      if (existing) continue;

      const comment = new Comment({
        text,
        authorId: author._id,
        videoId: video._id,
        // Comments land after the video was posted, newest last.
        date: new Date(video.date.getTime() + (i + 1) * 3600 * 1000 * (6 + i)),
      });
      await comment.save();

      if (!video.comments.some((id) => id.equals(comment._id))) {
        video.comments.push(comment._id);
      }
      added++;
    }
    await video.save();
  }

  console.log(`\nAdded ${added} comment(s)`);
  console.log(
    `\nSeed complete: ${USERS.length} users, ${VIDEOS.length} videos. ` +
    `Log in as any username with the password "${PASSWORD}".`
  );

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
