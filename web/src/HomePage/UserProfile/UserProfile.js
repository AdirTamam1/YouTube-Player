import { useContext, useEffect, useState } from "react";
import { CurrentUserContext } from "../../App";
import { useParams } from "react-router-dom";
import VideoGrid from "../../Components/VideoGrid/VideoGrid";
import UserEditProfileDropdown from "./UserEditProfileDropdown";
import { fetchUserById, fetchUserVideos } from "../../axios/dataAccess";
import { compact } from "../../Utils/Compact";
import SubscribeButton from "../../WatchVideoPage/BottomSection/SubLikeShareRow/SubscribeButton/SubscribeButton";
import ProfilePic from "../../Components/UserLabel/ProfilePic/ProfilePic";
import DisplayName from "../../Components/UserLabel/DisplayName/DisplayName";

export default function UserProfile() {
  const { currentUser } = useContext(CurrentUserContext);
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const responseUser = await fetchUserById(userId);
        setUser(responseUser);
      } catch (error) {
        console.error("Error fetching user:", error);
        setUser(null);
      }
    }

    async function fetchVideos() {
      try {
        const videoList = await fetchUserVideos(userId);
        setVideos(videoList);
      } catch (error) {
        console.error("Error fetching videos:", error);
        setVideos([]);
      }
    }

    fetchUserData();
    fetchVideos();
  }, [userId]);

  return (
    <div className="w-100 h-100 d-flex align-items-center text-body">
      {user ? (
        <div className="w-100 h-100">
          <div className="mb-5 mx-3 d-flex align-items-center">
            <div className="me-3">
              <ProfilePic user={user} size="xl" />
            </div>
            <div className="text-start">
              <div className="mb-1">
                <DisplayName user={user} size="lg" />
              </div>
              @{user.username} 🞄 {compact(user.subscribers)} subscribers 🞄{" "}
              {videos.length} videos
              <div className="mt-4">
                <SubscribeButton uploader={user} setUploader={setUser} />
              </div>
            </div>
            { currentUser && currentUser.user.id === user.id ? (
              <div className="align-self-start ms-4">
                <UserEditProfileDropdown user={user} />
              </div>
            ) : null}
          </div>
          <div>
            <VideoGrid videos={videos} />
          </div>
        </div>
      ) : (
        <h3>User Not Found</h3>
      )}
    </div>
  );
}
