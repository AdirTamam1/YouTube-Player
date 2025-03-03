import VideoItem from "../VideoItem/VideoItem";

function VideoList({ videos, compact=false }) {
  return (
    <div>
      {videos.map((video) => {
        return <VideoItem video={video} compact={compact} />;
      })}
    </div>
  );
}

export default VideoList;
