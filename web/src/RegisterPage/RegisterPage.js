import "./RegisterPage.css";
import { useState, useContext, useEffect } from "react";
import {
  Form,
  Button,
  FloatingLabel,
  Image,
  CloseButton,
} from "react-bootstrap";
import {
  validateUsername,
  validateDisplayName,
  validatePassword,
} from "./Validation";
import { Link, useNavigate } from "react-router-dom";
import { CurrentUserContext } from "../App";
import { getUserToken, registerUser } from "../axios/dataAccess";

function RegisterPage({ users }) {
  const [validated, setValidated] = useState(false);
  const { currentUser, setCurrentUser } = useContext(CurrentUserContext);

  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [displayNameError, setDisplayNameError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePictureError, setProfilePictureError] = useState("");
  const [generalError, setGeneralError] = useState("");

  const navigate = useNavigate();

  const onSubmit = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const form = event.currentTarget;
    const valid = form.checkValidity();
    if (valid === false) {
      setValidated(true);
      return;
    }

    async function registerWithServer() {
      try {
        await registerUser(
          { username: username, displayName: displayName, password: password },
          profilePicture
        );

        login();
      } catch (error) {
        if (error.response && error.response.data) {
          const data = error.response.data;
          if (data.username) {
            setUsernameError(data.username);
          }
          if (data.displayName) {
            setDisplayNameError(data.displayName);
          }
          if (data.password) {
            setPasswordError(data.password);
          }
          if (data.pfpFile) {
            setProfilePictureError(data.pfpFile);
          }
        } else {
          setGeneralError("An error occurred");
        }
      }
    }
    async function login() {
      try {
        const response = await getUserToken({
          username: username,
          password: password,
        });
        setCurrentUser(response);
        navigate("/");
      } catch (error) {
        if (error.response && error.response.data) {
          const message = error.response.data.message;
          setGeneralError(message);
        } else {
          console.error("Error logging in:", error);
          setGeneralError("An error occurred");
        }
      }
    }

    registerWithServer();
  };

  useEffect(() => {
    setValidated(false);
    setGeneralError("");
  }, [username, displayName, password, confirmPassword, profilePicture]);

  const onClose = () => {
    navigate("/");
  };

  return (
    <div
      data-bs-theme="light"
      className="bg-body-secondary d-flex justify-content-center align-items-start"
    >
      <div className="card shadow my-5 p-3 px-5 pb-5" id="register-page">
        <CloseButton
          className="position-absolute top-0 start-0 m-3"
          id="close-button-register"
          onClick={onClose}
        />
        <Link
          to="/login"
          className="position-absolute top-0 end-0 m-3 link-primary link-offset-2 link-underline-opacity-25 link-underline-opacity-100-hover"
        >
          Already have an account?
        </Link>{" "}
        <div className="card-body">
          <h1 className="card-title my-5 fs-2 fw-bold text-primary">
            Register
          </h1>
          <Form
            noValidate
            validated={validated}
            onSubmit={onSubmit}
            className="text-start"
          >
            <Form.Group controlId="username" formFloating className="mb-4">
              <FloatingLabel label="Username">
                <Form.Control
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setUsernameError(validateUsername(e.target.value));
                  }}
                  minLength={3}
                  maxLength={20}
                  pattern="^[a-zA-Z0-9]+$"
                  required
                  isInvalid={validated || usernameError !== ""}
                />
                <Form.Control.Feedback type="invalid">
                  {usernameError}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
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
                  isInvalid={validated || displayNameError !== ""}
                />
                <Form.Control.Feedback type="invalid">
                  {displayNameError}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
            <Form.Group controlId="password" className="mb-4">
              <FloatingLabel label="Password">
                <Form.Control
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError(validatePassword(e.target.value));
                  }}
                  minLength={8}
                  maxLength={50}
                  pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$"
                  required
                  isInvalid={validated || passwordError !== ""}
                />
                <Form.Control.Feedback type="invalid">
                  {passwordError}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
            <Form.Group controlId="confirmPassword" className="mb-4">
              <FloatingLabel label="Confirm Password">
                <Form.Control
                  type="password"
                  name="confimPassword"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                  pattern={password}
                  isInvalid={validated && confirmPassword !== password}
                />
                <Form.Control.Feedback type="invalid">
                  Passwords do not match.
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
            <Form.Group id="generalError" className="mb-4">
              <Form.Control.Feedback type="invalid">
                {generalError}
              </Form.Control.Feedback>
            </Form.Group>
            <div className="d-flex justify-content-center">
              <Button type="submit">Submit</Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
