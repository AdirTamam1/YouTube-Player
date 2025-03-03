function generateUniqueId() {
  return `${Math.floor(new Date().getTime()).toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

module.exports = {
  generateUniqueId,
};
