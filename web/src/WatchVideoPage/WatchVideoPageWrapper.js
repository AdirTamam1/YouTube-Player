import { useParams } from "react-router-dom";
import WatchVideoPage from "./WatchVideoPage";

function WatchVideoPageWrapper() {
  const { videoId, authorId } = useParams();
  

  // Keying WatchVideoPage on videoId to force rerender
  return <WatchVideoPage videoId={videoId} authorId={authorId} />;
}

export default WatchVideoPageWrapper;
