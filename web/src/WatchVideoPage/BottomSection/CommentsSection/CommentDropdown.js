import React from "react";
import { Dropdown } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { CurrentUserContext } from "../../../App";
import EditCommentModal from "./EditCommentModal";
import { deleteComment } from "../../../axios/dataAccess";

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
    <i className="bi bi-three-dots-vertical"></i>
    {children}
  </button>
));

function CommentDropdown({ videoId, comment, comments, setComments }) {
  const [editModalShow, setEditModalShow] = React.useState(false);
  const { currentUser } = React.useContext(CurrentUserContext);
  const navigate = useNavigate();

  const handleSelect = (eventKey) => {
    if (currentUser === null) {
      navigate("/login");
    }
    if (eventKey === "edit") {
      // Prompt edit modal
      setEditModalShow(true);
    } else if (eventKey === "delete") {
      RemoveCommentfromVideo();
      async function RemoveCommentfromVideo() {
        const userId = currentUser.user.id;
        const token = currentUser.token;
        try {
          await deleteComment(userId, videoId, comment.id, token);
          setComments(comments.filter((c) => c.id !== comment.id));
        } catch (error) {
          console.error("Error deleting comment:", error);
        }
      }
    }
  };

  return (
    <>
      <Dropdown onSelect={handleSelect}>
        <Dropdown.Toggle
          as={CustomDropdown}
          id="dropdown-basic"
        ></Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Item as="button" eventKey="edit">
            <i className="bi bi-pencil-square me-3"></i>
            Edit
          </Dropdown.Item>
          <Dropdown.Item as="button" eventKey="delete">
            <i className="bi bi-trash3 me-3"></i>
            Delete
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
      <EditCommentModal
        show={editModalShow}
        setShow={setEditModalShow}
        videoId={videoId}
        comment={comment}
        comments={comments}
        setComments={setComments}
      />
    </>
  );
}

export default CommentDropdown;
