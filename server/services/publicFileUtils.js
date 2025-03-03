const fs = require("fs");
const path = require("path");

const PUBLIC_DIR = path.join(__dirname, "..", "build");

// Used to save files such as images and videos to the public directory
function saveFile(folder, file, name) {
  // Copy the file to the public directory
  const fileName = `${name}${path.extname(file.originalname)}`;
  const filePath = path.join(PUBLIC_DIR, folder, fileName);
  fs.copyFileSync(file.path, filePath);
  return `/${folder}/${fileName}`;
}

module.exports = {
  saveFile,
};
