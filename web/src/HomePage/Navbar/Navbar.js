import { Button, Form } from "react-bootstrap";
import { Dropdown } from "react-bootstrap";
import { Link, useNavigate, createSearchParams } from "react-router-dom";
import { ThemeContext } from "../../App";
import { CurrentUserContext } from "../../App";
import { useContext, useRef } from "react";
import UserLabel from "../../Components/UserLabel/UserLabel";
import "./Navbar.css";

function Navbar() {
  const { theme, setTheme } = useContext(ThemeContext);
  const { currentUser, setCurrentUser } = useContext(CurrentUserContext);

  const navigate = useNavigate();
  const query = useRef(null);

  const handleSelectTheme = (eventKey) => {
    setTheme(eventKey.toLowerCase());
  };

  const handleUserDropdown = (eventKey) => {
    if (eventKey === "logout") {
      setCurrentUser(null);
      navigate("/register");
    } else if (eventKey === "profile") {
      navigate(`/users/${currentUser.user.id}`, { state: { userId: currentUser.user.id} });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const searchQuery = query.current.value;
    if (!searchQuery) return;
    navigate({
      pathname: "/search",
      search: createSearchParams({ query: searchQuery }).toString(),
    });
  };

  return (
    <nav className="navbar p-0 bg-body-secondary bg-gray">
      <div className="container-fluid">
        <Link
          className="navbar-brand mx-4 p-0 my-0 fs-1 fw-bold text-primary d-flex align-items-baseline"
          to="/"
        >
          <i className="bi bi-youtube me-2 mb-0"></i>
          <p className="display-6 mb-0">YouTube</p>
        </Link>
        <Form
          className="d-flex w-25"
          role="search"
          onSubmit={handleSubmit}
          noValidate
        >
          <Form.Control
            type="search"
            placeholder="Search"
            className="me-2"
            aria-label="Search"
            ref={query}
          />
          <Button variant="outline-primary" type="submit">
            <i className="bi bi-search m-0"></i>
          </Button>
        </Form>

        <div className="d-flex align-items-center">
          <Dropdown onSelect={handleSelectTheme}>
            <Dropdown.Toggle variant="secondary" id="dropdown-basic">
              {theme === "system" ? (
                <i className="bi bi-circle-half"></i>
              ) : theme === "light" ? (
                <i className="bi bi-brightness-high"></i>
              ) : (
                <i className="bi bi-moon-fill"></i>
              )}
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item
                className="btn-transparent-primary-strong"
                eventKey="Light"
              >
                <i className="bi bi-brightness-high me-2"></i>
                Light
              </Dropdown.Item>
              <Dropdown.Item
                className="btn-transparent-primary-strong"
                eventKey="Dark"
              >
                <i className="bi bi-moon-fill me-2"></i>
                Dark
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item
                className="btn-transparent-primary-strong"
                eventKey="System"
              >
                <i className="bi bi-circle-half me-2"></i>
                System
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          {currentUser ? (
            <Dropdown onSelect={handleUserDropdown} className="mx-2">
              <Dropdown.Toggle
                id="user-dropdown"
                variant="none"
                className="d-flex align-items-center"
              >
                <UserLabel className="mx-4 pfp-md" user={currentUser.user} size="md" />
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item
                  className="btn-transparent-primary"
                  eventKey="profile"
                >
                  Profile
                </Dropdown.Item>
                <Dropdown.Item
                  className="btn-transparent-primary"
                  eventKey="logout"
                >
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <Link className="mx-4 btn btn-primary" to="/login">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
