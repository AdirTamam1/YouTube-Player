import ProfilePic from "../../../Components/UserLabel/ProfilePic/ProfilePic.js";
import DisplayName from "../../../Components/UserLabel/DisplayName/DisplayName.js";
import SubscribeButton from "./SubscribeButton/SubscribeButton.js";
import LikeButton from "./LikeButton/LikeButton.js";
import ShareButton from "./ShareButton/ShareButton.js";
import { compact } from "../../../Utils/Compact.js";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchUserById } from "../../../axios/dataAccess.js";

function SubLikeShareRow({ video, setVideo }) {
  const [author, setAuthor] = useState(null);
  const navigate = useNavigate();

  const onClick = () => {
    navigate(`/users/${author.id}`, { state: { userId: author.id } });
  };

  useEffect(() => {
    async function fetchAuthor() {
      try {
        const user = await fetchUserById(video.authorId);
        setAuthor(user);
      } catch (error) {
        console.error("Error fetching author:", error);
        setAuthor(null);
      }
    }
    fetchAuthor();
  }, [video.authorId, setAuthor]);

  return (
    <div className="p-1 my-2">
      {author && (
        <div className="UserLabel d-flex align-items-center">
          <div className="me-2">
            <div
              className="btn btn-transparent-primary p-0 m-0"
              onClick={onClick}
            >
              <ProfilePic user={author} size="md" />
            </div>
          </div>
          <div className="me-5 d-flex flex-column">
            <div
              className="btn btn-transparent-primary p-0 m-0"
              onClick={onClick}
            >
              <DisplayName user={author} size="md" />
            </div>
            {compact(author.subscribers)} subscribes
          </div>
          <div className="me-2">
            <SubscribeButton uploader={author} />
          </div>
          <div className="me-2">
            <LikeButton video={video} setVideo={setVideo} />
          </div>
          <ShareButton />
        </div>
      )}
    </div>
  );
}

export default SubLikeShareRow;
