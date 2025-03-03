import { useContext, useState } from "react";
import { CurrentUserContext } from "../../../../App";
import { useNavigate } from "react-router-dom";

function SubscribeButton({ uploader, setUploader }) {
  const [isActive, setIsActive] = useState(false);
  const { currentUser } = useContext(CurrentUserContext);
  const navigate = useNavigate();

  const pressed = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (isActive) {
      setIsActive(false);
      setUploader({ ...uploader, subscribers: uploader.subscribers - 1 });
    } else {
      setIsActive(true);
      setUploader({ ...uploader, subscribers: uploader.subscribers + 1 });
    }
  };

  return (
    <div>
      <button
        type="button"
        className={`btn rounded-pill ${
          isActive ? "btn-secondary active" : "btn-primary"
        }`}
        data-toggle="button"
        aria-pressed={isActive}
        onClick={pressed}
      >
        {isActive ? "Subscribed" : "Subscribe"}
      </button>
    </div>
  );
}

export default SubscribeButton;
