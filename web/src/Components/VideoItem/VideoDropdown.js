import React, { useContext } from "react";
import { Dropdown } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import EditVideoModal from "./EditVideoModal";
import { deleteVideo } from "../../axios/dataAccess"
import { CurrentUserContext } from "../../App";

const CustomDropdown = React.forwardRef(({ children, onClick }, ref) => (
  <button
    ref={ref}
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick(e);
    }}
    className="btn btn-transparent-primary p-1"
  >
    <i class="bi bi-three-dots-vertical"></i>
    {children}
  </button>
));

function VideoDropdown({ video }) {
  const { id, authorId } = video;
  const { currentUser } = useContext(CurrentUserContext);

  const [editModalShow, setEditModalShow] = React.useState(false);

  async function delVideo() {
    try {
      const token = currentUser.token;
      await deleteVideo(authorId, id, token);
    } catch (error) {
      if (error.response && error.response.data) {
        const message = error.response.data.message;
        console.error(message);
      } else {
        console.error("Error deleting video:", error);
      }
    }
  }

  const handleSelect = (eventKey, event) => {
    event.stopPropagation();
    event.preventDefault();
    if (eventKey === "edit") {
      // Prompt edit modal
      setEditModalShow(true);
    } else if (eventKey === "delete") {
      delVideo();
    }
  };

  return (
    <Dropdown onSelect={(eventKey, event) => handleSelect(eventKey, event)}>
      <Dropdown.Toggle
        as={CustomDropdown}
        id="dropdown-basic"
      ></Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Item as="button" eventKey="edit">
          <i class="bi bi-pencil-square me-3"></i>
          Edit
        </Dropdown.Item>
        <Dropdown.Item as="button" eventKey="delete">
          <i class="bi bi-trash3 me-3"></i>
          Delete
        </Dropdown.Item>
      </Dropdown.Menu>
      <div onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}>
        <EditVideoModal
          show={editModalShow}
          setShow={setEditModalShow}
          video={video}
        />
      </div>
    </Dropdown>
  );
}

export default VideoDropdown;
