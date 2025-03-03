const net = require("net");
const videoService = require("./videoService");

const RequestType = Object.freeze({
  VIEW_UPDATE: "VIEW_UPDATE",
  GET_SUGGESTIONS: "GET_SUGGESTIONS",
});

const createClient = (message, resolve, reject) => {
  const client = new net.Socket();

  client.on("connect", () => {
    const messageBuffer = Buffer.from(message);
    const lengthBuffer = Buffer.alloc(4);
    lengthBuffer.writeUInt32BE(messageBuffer.length, 0);
    client.write(Buffer.concat([lengthBuffer, messageBuffer]));
  });

  client.on("data", (data) => {
    if (!client.expectedLength) {
      client.expectedLength = data.readUInt32BE(0);
      client.receivedData = data.slice(4);
    } else {
      client.receivedData = Buffer.concat([client.receivedData, data]);
    }

    if (client.receivedData.length >= client.expectedLength) {
      console.log(`Received: ${client.receivedData.toString()}`);
      client.end();
      resolve(client.receivedData.toString());
    }
  });

  client.on("error", (error) => {
    console.error(`Error: ${error}`);
    client.end();
    reject(error);
  });

  client.connect(
    process.env.SUGGESTION_SERVER_PORT,
    process.env.SUGGESTION_SERVER_HOST
  );

  return client;
};

const updateViews = async (userId, videoId) => {
  try {
    return new Promise((resolve, reject) => {
      const message = `${RequestType.VIEW_UPDATE},${userId},${videoId}`;
      createClient(message, resolve, reject);
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

const getSuggestions = async (userId) => {
  if (!userId) {
    return getRandomVideos(await videoService.findAll(), 10);
  } 

  const message = `${RequestType.GET_SUGGESTIONS},${userId}`;
  let response;
  try {
    response = await new Promise((resolve, reject) => {
      createClient(message, resolve, reject);
    });
  } catch (error) {
    console.error(error);
    return getRandomVideos(await videoService.findAll(), 10);
  }

  if (response === "ERROR") {
    throw new Error(`Server error: ${response}`);
  }

  const videoIds = response.split(",");
  const videos = [];
  for (const videoId of videoIds) {
    const video = await videoService.findById(videoId);
    if (video) {
      videos.push(video);
    }
  }

  // If the server did not return enough videos, add random videos
  left = 10 - videos.length;
  const pool = (await videoService.findAll()).filter(
    (video) => !videos.some((v) => v._id === video._id)
  );
  const randomVideos = await getRandomVideos(pool, left);

  return videos.concat(randomVideos);
};

async function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Function to get a random selection of videos
async function getRandomVideos(videosPool, n) {
  return (await shuffleArray(videosPool)).slice(0, n);
}

module.exports = {
  updateViews,
  getSuggestions,
};
