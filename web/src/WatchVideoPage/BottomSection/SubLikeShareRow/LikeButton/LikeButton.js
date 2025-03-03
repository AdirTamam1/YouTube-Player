import { useContext, useEffect, useRef, useState } from "react";
import { compact } from "../../../../Utils/Compact";
import { CurrentUserContext } from "../../../../App";
import { useNavigate } from "react-router-dom";

function LikeButton({video, setVideo}) {
  const [ isActive, setIsActive ] = useState(false);
  const { currentUser } = useContext(CurrentUserContext);
  const navigate = useNavigate();

  const onClick = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (isActive) {
      video.likes--;
      setVideo(video);
    } else {
      video.likes++;
      setVideo(video);
    }
    setIsActive(!isActive);
  }

  useEffect(() => {
    setIsActive(false);
  }, [video]);

  return(
    <div>
      <button id="LikeBtn"
        type="button" 
        className={"btn btn-transparent-primary rounded-pill " + (isActive ? "active" : "")}
        data-toggle="button"
        aria-pressed={isActive}
        onClick={onClick}>
        {isActive ? <i class='bi bi-hand-thumbs-up-fill'></i> : <i class="bi bi-hand-thumbs-up"></i>} {compact(video.likes)}
      </button>
    </div>
  );
}

export default LikeButton;