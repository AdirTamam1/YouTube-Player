import React, { useEffect } from "react";
import DisplayName from "../../../Components/UserLabel/DisplayName/DisplayName";
import ProfilePic from "../../../Components/UserLabel/ProfilePic/ProfilePic";
import timeAgo from "../../../Utils/TimeAgo";
import { CurrentUserContext } from "../../../App";
import "./VideoCard.css";
import VideoDropdown from "../../VideoItem/VideoDropdown";
import { useNavigate } from "react-router-dom";
import { fetchUserById } from "../../../axios/dataAccess";

function VideoCard({ video }) {
  const { id, authorId, title, date, thumbnail, views } = video;
  const [ author, setAuthor ] = React.useState(null);

  const time = timeAgo(date);
  const compactViews = Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(views);
  const navigate = useNavigate();
  const { currentUser } = React.useContext(CurrentUserContext);

  useEffect(() => {
    async function fetchAuthor() {
      try {
        const author = await fetchUserById(video.authorId);
        setAuthor(author);
      } catch (error) {
        console.error("Error fetching author:", error);
        setAuthor(null);
      }
    }

    fetchAuthor();
  }, [video.authorId]);

  const watchVideo = () => {
    navigate("/watch/" + id, {
      state: { videoId: id, authorId: video.authorId },
    });
  };

  React.useEffect(() => {
    async function fetchAuthor() {
      try {
        const user = await fetchUserById(authorId);
        setAuthor(user);
      } catch (error) {
        console.error("Error fetching author:", error);
        setAuthor(null);
      }
    }
    fetchAuthor();
  }, [authorId, setAuthor]);

  const onClick = (e) => {
    e.stopPropagation();
    navigate(`/users/${authorId}`, { state: { userId: authorId } });
  };

  return (
    <div className="col">
      <div
        className="VideoCard card btn btn-transparent-primary"
        onClick={watchVideo}
      >
        <div className="ratio ratio-16x9 align-self-center overflow-hidden m-1">
          <img
            src={thumbnail}
            className="card-img-top rounded object-fit-cover"
            alt="..."
          />
        </div>
        <div className="card-body p-1 text-start mx-2 row flex-nowrap">
          {author && (
            <div className="col-auto p-0">
              <div
                className="btn btn-transparent-primary p-0 m-0"
                onClick={onClick}
              >
                <ProfilePic user={author} size="sm" />
              </div>
            </div>
          )}
          <div className="col w-75">
            <h2 className="card-title text-truncate w-100">{title}</h2>
            {author && (
              <div className="d-flex mt-1 card-text text-truncate p-0 w-100">
                <div
                  className="btn btn-transparent-primary text-start p-0 m-0"
                  onClick={onClick}
                >
                  <DisplayName user={author} size="sm" />
                </div>
              </div>
            )}
            <small className="card-text m-0 d-inline-block text-truncate w-100">
              {compactViews} views 🞄 {time}
            </small>
          </div>
          {currentUser && currentUser.user.id === authorId ? (
            <div className="col-auto p-0">
              <VideoDropdown video={video} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default VideoCard;
