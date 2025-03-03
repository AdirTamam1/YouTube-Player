import { useContext, useState } from "react";
import { Button, FloatingLabel, Form, Modal } from "react-bootstrap";
import { CurrentUserContext, ThemeContext } from "../../App";
import {
  getDescriptionError,
  getTitleError,
} from "../../CreateVideoPage/Validation";
import { updateVideo } from "../../axios/dataAccess"

function EditVideoModal({ show, setShow, video }) {
  const { theme } = useContext(ThemeContext);
  const { currentUser } = useContext(CurrentUserContext);

  const [title, setTitle] = useState(video.title);
  const [titleError, setTitleError] = useState("");
  const [description, setDescription] = useState(video.description);
  const [descriptionError, setDescriptionError] = useState("");

  const handleClose = () => {
    setTitle(video.title);
    setDescription(video.description);
    setTitleError("");
    setDescriptionError("");
    setShow(false);
  };

  const onSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();

    async function updateVideo1() {
      try {
        const userId = video.authorId;
        const token = currentUser.token;
        await updateVideo(userId, video.id, {title, description}, token);
        setShow(false);
      } catch (error) {
        if (error.response && error.response.data) {
          const message = error.response.data.message;
          console.error(message);
        } else {
          console.error("Error updating video:", error);
        }
      }
    }

    if (form.checkValidity() === false) {
      return;
    }
    if (title === video.title && description === video.description) {
      handleClose();
      return;
    }
    // Update video
    updateVideo1();
    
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
          <Modal.Title className="text-body">Edit Video Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
            noValidate
            onSubmit={onSubmit}
            id="EditVideoForm"
          >
            <Form.Group controlId="title" formFloating className="mb-4">
              <FloatingLabel label="Title" className="text-body">
                <Form.Control
                  type="text"
                  name="title"
                  placeholder="Title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setTitleError(getTitleError(e.target.value));
                  }}
                  maxLength={70}
                  required
                  isInvalid={titleError !== ""}
                  autoFocus
                />
                <Form.Control.Feedback type="invalid">
                  {titleError}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
            <Form.Group controlId="description" className="mb-4">
              <FloatingLabel label="Description" className="text-body">
                <Form.Control
                  as="textarea"
                  name="description"
                  placeholder="Description"
                  style={{ height: "200px" }}
                  value={description}
                  pattern={"^.{1, 70}$"}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setDescriptionError(getDescriptionError(e.target.value));
                  }}
                  maxLength={1000}
                  required
                  isInvalid={descriptionError !== ""}
                />
                <Form.Control.Feedback type="invalid">
                  {descriptionError}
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

export default EditVideoModal;
