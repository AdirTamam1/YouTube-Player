export function getVideoById(videos, id) {
  const video = videos.filter((video) => video.id === id);
  if (video.length === 1) return video[0];
  return null;
}
