import React, { useContext } from "react";
import { Dropdown } from "react-bootstrap";
import EditUserModal from "./EditUserModal";
import { deleteUser } from "../../axios/dataAccess";
import { useNavigate } from "react-router-dom";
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
    <i className="bi bi-three-dots-vertical"></i>
    {children}
  </button>
));

function UserEditProfileDropdown({ user }) {
  const [editModalShow, setEditModalShow] = React.useState(false);
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useContext(CurrentUserContext);

  const handleSelect = (eventKey, event) => {
    event.stopPropagation();
    event.preventDefault();
    if (eventKey === "edit") {
      // Prompt edit modal
      setEditModalShow(true);
    } else if (eventKey === "delete") {
      // Remove user
      RemoveUser();
      async function RemoveUser() {
        const userId = user.id;
        const token = currentUser.token;
        try {
          await deleteUser(userId, token);
          setCurrentUser(null);
          navigate("/");
        } catch (error) {
          console.error("Error deleting user:", error);
        }
      }
    }
  };

  return (
    <>
      <Dropdown onSelect={(eventKey, event) => handleSelect(eventKey, event)}>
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
        <div
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
        ></div>
      </Dropdown>
      <EditUserModal
        show={editModalShow}
        setShow={setEditModalShow}
        user={user}
      />
    </>
  );
}

export default UserEditProfileDropdown;
