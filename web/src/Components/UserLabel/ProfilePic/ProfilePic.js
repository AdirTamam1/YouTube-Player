import { Image } from "react-bootstrap";
import "./ProfilePic.css";

function ProfilePic({ user, size }) {
  const pfp = user.pfp;

  return (
    <div className={"p-0 pfp-" + size}>
      <Image
        src={pfp}
        roundedCircle
        fluid
        width="100%"
        height="100%"
        className="round-pic border-0"
      />
    </div>
  );
}


export default ProfilePic;