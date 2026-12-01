import { useContext, useState } from "react";
import { Button, CloseButton, FloatingLabel, Form } from "react-bootstrap";

import { Link, useNavigate } from "react-router-dom";
import { CurrentUserContext } from "../App";
import { getUserToken } from "../axios/dataAccess";
import "./LoginPage.css";

function LoginPage() {
  const [validated, setValidated] = useState(false);
  const { setCurrentUser } = useContext(CurrentUserContext);
  const [errorMessage, setErrorMessage] = useState("");
  const [isValid, setIsValid] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      const response = await getUserToken({ username, password });
      const user = response.user;
      const token = response.token;
      setCurrentUser({ user, token });
      setIsValid(true);
      navigate("/");
    } catch (error) {
      // Distinguish a rejected login from the server being unreachable.
      // Showing "Invalid credentials" for a network error told users their
      // password was wrong when the server was simply still waking up.
      if (error.response && error.response.data && error.response.data.message) {
        setErrorMessage(error.response.data.message);
      } else if (error.response) {
        setErrorMessage("Something went wrong. Please try again.");
      } else {
        console.error("Error logging in:", error);
        setErrorMessage(
          "Could not reach the server. It may be starting up - wait a few seconds and try again."
        );
      }
      setIsValid(false);
    }

    setValidated(true);
  };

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
          id="close-button-login"
          onClick={onClose}
        />
        <Link
          to="/register"
          className="position-absolute top-0 end-0 m-3 link-primary link-offset-2 link-underline-opacity-25 link-underline-opacity-100-hover"
        >
          Don't have an account?
        </Link>
        <div className="card-body">
          <h1 className="card-title my-5 fs-2 fw-bold text-primary">Log In</h1>
          <Form
            noValidate
            validated={validated && isValid}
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
                  }}
                  isInvalid={validated && !isValid}
                />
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
                  }}
                  required
                  isInvalid={validated && !isValid}
                />
                <Form.Control.Feedback type="invalid">
                  {errorMessage}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
            <div className="d-flex justify-content-center">
              <Button type="submit">Log In</Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
