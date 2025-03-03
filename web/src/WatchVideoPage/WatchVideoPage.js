import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState, useContext } from "react";
import SubLikeShareRow from "./BottomSection/SubLikeShareRow/SubLikeShareRow.js";
import DescriptionBox from "./BottomSection/DescriptionBox/DescriptionBox.js";
import CommentsSection from "./BottomSection/CommentsSection/CommentsSection.js";
import "./WatchVideoPage.css";
import VideoList from "../Components/VideoList/VideoList.js";
import { CurrentUserContext } from "../App";
import { fetchVideoById, fetchVideos, viewVideo } from "../axios/dataAccess.js";

function WatchVideoPage({ videoId, authorId }) {
  const navigate = useNavigate();
  const videoTag = useRef(null);
  const [videos, setVideos] = useState([]);
  const [video, setVideo] = useState(null);
  const { currentUser } = useContext(CurrentUserContext);

  useEffect(() => {
    async function fetchVideosData() {
      try {
        const videos = await fetchVideos(currentUser ? currentUser.token : null);
        setVideos((videos ? videos : []).filter((v) => v.id !== videoId));
      } catch (error) {
        console.error("Error fetching videos:", error);
        setVideos([]);
      }

    }

    async function fetchCurrentVideo() {
      try {
        const video = await fetchVideoById(authorId, videoId);
        setVideo(video);
      } catch (error) {
        console.error("Error fetching video:", error);
        setVideo(null);
      }
      fetchVideosData();
    }

    async function registerView() {
      try {
        await viewVideo(authorId, videoId, currentUser ? currentUser.token : null);
      } catch (error) {
        console.error("Error registering video view:", error);
      }
    }

          
    fetchCurrentVideo();
    registerView();
  }, [videoId, authorId, currentUser]);

  useEffect(() => {
    if (videoTag.current) {
      videoTag.current.load();
    }
  }, [video]);

  const returnHome = () => {
    navigate("/");
  };

  return (
    <div className="bg-body d-flex flex-column w-100 h-100">
      {video ? (
        <div className="row">
          <div className="col-7">
            <div className="text-body w-100">
              <div className="p-0">
                <video
                  className="watchVideo"
                  controls
                  width="100%"
                  height="auto"
                  ref={videoTag} 
                >
                  <source src={video.video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
              <h4 className="text-truncate w-100 my-2 text-start ms-2">
                {video.title}
              </h4>
              <SubLikeShareRow
                video={video}
                setVideo={setVideo}
              />
              <DescriptionBox video={video} />
              <CommentsSection
                video={video}
              />
            </div>
          </div>
          <div className="col-5 overflow-auto">
            <VideoList
              videos={videos}
              compact={true}
            />
          </div>
        </div>
      ) : (
        <div>
          <button type="button" class="btn btn-primary" onClick={returnHome}>
            No videos found, press to return to home page.
          </button>
        </div>
      )}
    </div>
  );
}

export default WatchVideoPage;
