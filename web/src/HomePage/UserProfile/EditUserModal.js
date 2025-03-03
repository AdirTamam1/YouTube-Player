import { useContext, useState } from "react";
import { Button, FloatingLabel, Form, Image, Modal } from "react-bootstrap";
import { CurrentUserContext, ThemeContext } from "../../App";
import { validateDisplayName } from "../../RegisterPage/Validation";
import { updateUser } from "../../axios/dataAccess";

function EditUserModal({ show, setShow, user }) {
  const { theme } = useContext(ThemeContext);
  const { currentUser, setCurrentUser } = useContext(CurrentUserContext);

  const [displayName, setDisplayName] = useState(user.displayName);
  const [displayNameError, setDisplayNameError] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePictureError, setProfilePictureError] = useState("");

  const handleClose = () => {
    setDisplayName(user.displayName);
    setDisplayNameError("");
    setProfilePicture(null);
    setProfilePictureError("");
    setShow(false);
  };

  const onSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();

    if (form.checkValidity() === false) {
      return;
    }
    if (displayName === user.displayName && !profilePicture) {
      handleClose();
      return;
    }

    async function updateUserServer() {
      try {
        const updated = await updateUser(
          user.id,
          { displayName },
          profilePicture,
          currentUser.token
        );
        if (updated) {
          setCurrentUser({ user: updated, token: currentUser.token });
        }
        handleClose();
      } catch (error) {
        console.error(error);
        setDisplayNameError("Failed to update user information.");
      }
    }
    updateUserServer();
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
          <Modal.Title className="text-body">Edit User Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form noValidate onSubmit={onSubmit} id="EditVideoForm">
            <Form.Group controlId="displayName" className="mb-4">
              <FloatingLabel label="Display Name">
                <Form.Control
                  type="text"
                  name="displayName"
                  placeholder="Display Name"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    setDisplayNameError(validateDisplayName(e.target.value));
                  }}
                  minLength={3}
                  maxLength={30}
                  pattern="^[a-zA-Z0-9_.%#$*\(\)&]+$"
                  required
                  isInvalid={displayNameError !== ""}
                />
                <Form.Control.Feedback type="invalid">
                  {displayNameError}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
            <Form.Group controlId="profilePicture" className="mb-4">
              <Form.Label>Profile Picture</Form.Label>
              <Form.Control
                type="file"
                name="profilePicture"
                required
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file && file.size > 5242880) {
                    setProfilePictureError("File must be less than 5MB.");
                    e.target.value = null;
                  } else {
                    setProfilePicture(file);
                    setProfilePictureError("");
                  }
                }}
              />
              <Form.Control.Feedback type="invalid">
                {profilePictureError}
              </Form.Control.Feedback>
              {profilePicture ? (
                <div className="ProfileImageDiv d-block mx-auto mt-3">
                  <Image
                    src={URL.createObjectURL(profilePicture)}
                    roundedCircle
                    fluid
                    width="100%"
                    height="100%"
                    className="ProfileImage border-0"
                  />
                </div>
              ) : null}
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

export default EditUserModal;
