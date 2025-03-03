import VideoCard from "./VideoCard/VideoCard";

function VideoGrid({ videos }) {

  return (
    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-2 row-cols-xl-3 row-cols-xxl-4 row-cols-xxxl-5 row-cols-xxxxl-6 g-3">
      {videos.map((video, index) => (
        <VideoCard key={index} video={video} />
      ))}
    </div>
  );
}

export default VideoGrid;
