import { useContext, useState } from "react";
import { Button, FloatingLabel, Form, Modal } from "react-bootstrap";
import { ThemeContext } from "../../../App";
import { getCommentError } from "./Validation";
import { updateComment } from "../../../axios/dataAccess";
import { CurrentUserContext } from "../../../App";

function EditCommentModal({
  show,
  setShow,
  videoId,
  comment,
  comments,
  setComments,
}) {
  const { theme } = useContext(ThemeContext);
  const { currentUser } = useContext(CurrentUserContext);
  const [text, setText] = useState(comment.text);
  const [textError, setTextError] = useState("");

  const handleClose = () => {
    setText(comment.text);
    setTextError("");
    setShow(false);
  };

  const onSubmit = (event) => {
    // TODO: Change to fetch the server
    const form = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();

    if (form.checkValidity() === false) {
      return;
    }
    if (text === comment.text) {
      handleClose();
      return;
    }

    updateCommentToVideo();
    async function updateCommentToVideo() {
      const userId = currentUser.user.id;
      const token = currentUser.token;
      try {
        const updatedComment = await updateComment(
          userId,
          videoId,
          comment.id,
          { text },
          token
        );
        setComments(
          comments.map((c) => (c.id === updatedComment.id ? updatedComment : c))
        );
      } catch (error) {
        console.error("Error updating comment:", error);
        setComments([]);
      }
    }

    handleClose();
  };

  return (
    <div>
      <Modal
        data-bs-theme={
          theme === "system"
            ? window.matchMedia("(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light"
            : theme
        }
        show={show}
        onHide={handleClose}
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-body">
            Edit Comment Information
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form noValidate onSubmit={onSubmit} id="EditCommentForm">
            <Form.Group controlId="text" formFloating className="mb-4">
              <FloatingLabel label="text" className="text-body">
                <Form.Control
                  type="text"
                  name="text"
                  placeholder="Edit comment..."
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setTextError(getCommentError(e.target.value));
                  }}
                  maxLength={500}
                  required
                  isInvalid={textError !== ""}
                  autoFocus
                />
                <Form.Control.Feedback type="invalid">
                  {textError}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" type="submit" onClick={onSubmit}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default EditCommentModal;
