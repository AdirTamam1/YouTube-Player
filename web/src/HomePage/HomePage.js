import { useEffect, useState, useContext } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import VideoGrid from "../Components/VideoGrid/VideoGrid";
import WatchVideoPageWrapper from "../WatchVideoPage/WatchVideoPageWrapper";
import { fetchVideos } from "../axios/dataAccess";
import Navbar from "./Navbar/Navbar";
import SearchPage from "./SearchPage/SearchPage";
import Sidebar from "./Sidebar/Sidebar";
import UserProfile from "./UserProfile/UserProfile";
import { CurrentUserContext } from "../App";

function HomePage() {
  const [videos, setVideos] = useState([]);
  const location = useLocation();
  const { currentUser } = useContext(CurrentUserContext);

  useEffect(() => {
    async function fetchVideosData() {
      try {
        const videosData = await fetchVideos(currentUser ? currentUser.token : null);
        setVideos(videosData ? videosData : []);
      } catch (error) {
        console.error("Error fetching videos:", error);
      }
    }
    if (location.pathname === "/") {
      fetchVideosData();
    }
  }
  , [location.pathname, currentUser]);
    

  return (
    <div className="bg-body d-flex flex-column h-100">
      <div className="row">
        <Navbar />
      </div>
      <div className="row overflow-auto h-100">
        <div className="d-flex p-0 h-100">
          <div className="bg-body-secondary d-flex flex-shrink-0 ps-1 pe-3 px-lg-2">
            <Sidebar />
          </div>
          <div className="p-3 overflow-auto h-100 w-100 p-4">
            <Routes>
              <Route index element={<VideoGrid className="" videos={videos} />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="users/:userId" element={<UserProfile />} />
              <Route path="watch/:videoId" element={<WatchVideoPageWrapper />} />
              <Route path="watch" element={<WatchVideoPageWrapper />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
