import "./VideoItem.css";
import timeAgo from "../../Utils/TimeAgo";
import ProfilePic from "../../Components/UserLabel/ProfilePic/ProfilePic";
import DisplayName from "../../Components/UserLabel/DisplayName/DisplayName";
import VideoDropdown from "./VideoDropdown";
import { CurrentUserContext } from "../../App";
import { useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { fetchUserById } from "../../axios/dataAccess";

function VideoItem({ video, compact = false }) {
  const {
    id,
    authorId,
    title,
    description,
    date,
    thumbnail,
    views,
  } = video;
  const { currentUser } = useContext(CurrentUserContext);

  const time = timeAgo(date);
  const compactViews = Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(views);
  const [author, setAuthor] = useState(null);
  const navigate = useNavigate();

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
    navigate("/watch/" + id, { state: { videoId: id } });
  };

  const onClick = (e) => {
    e.stopPropagation();
    navigate(`/users/${authorId}`, { state: { userId: authorId } });
  }


  return (
    <div
      className="VideoItem d-flex flex-row justify-content-start card btn btn-transparent-primary mb-3 p-0 text-start w-100"
      onClick={watchVideo}
    >
      <div className="VideoItemImage ratio ratio-16x9 align-self-center overflow-hidden m-1">
        <img
          src={thumbnail}
          className="card-img-top img-fluid rounded object-fit-cover"
          alt="..."
        />
      </div>
      <div
        className={"card-body text-truncate " + (compact ? "px-1 ps-2" : "")}
        id="VideoItemBody"
      >
        <h5 className={"card-title text-truncate " + (compact ? "w-100" : "w-75")}>
          {title}
        </h5>
        <small className="card-text">
          {compactViews} views 🞄 {time}{" "}
        </small>
        <div
          className={"d-flex align-items-center " + (compact ? "my-1" : "my-3")}
        >
          {!compact && author ? (
            <div className="me-2">
              <div
                className="btn btn-transparent-primary p-0 m-0"
                onClick={onClick}
              >
                <ProfilePic user={author} size="xs" />
              </div>
            </div>
          ) : null}
          {author ? (
            <div
              className="btn btn-transparent-primary p-0 m-0"
              onClick={onClick}
            >
              <DisplayName user={author} size={!compact ? "sm" : "xs"} />
            </div>
          ) : null}
        </div>
        {!compact ? (
          <small className="card-text d-inline-block text-truncate w-100">
            {description}
          </small>
        ) : null}
      </div>
      {currentUser && currentUser.user.id === authorId && (
        <div className="me-1 mt-1">
          <VideoDropdown video={video} />
        </div>
      )}
    </div>
  );
}

export default VideoItem;
