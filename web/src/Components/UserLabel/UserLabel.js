import Username from "./Username/Username";
import ProfilePic from "./ProfilePic/ProfilePic";
import DisplayName from "./DisplayName/DisplayName";
import "./UserLabel.css";

function UserLabel({ user, size }) {
  return (
    <div className={"UserLabel mx-2 d-flex" + (size === "lg" || size=== "xl" ? " align-items-center" : "")}>
      <div className={size === "lg" || size === "xl" ? "me-4" : "me-2"}>
        <ProfilePic user={user} size={size} />
      </div>
      <div>
        <DisplayName user={user} size={size} />
        <Username user={user} />
      </div>
    </div>
  );
}

export default UserLabel;
