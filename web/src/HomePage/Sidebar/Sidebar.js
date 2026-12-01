import "./Sidebar.css";
import SidebarButton from "./SidebarButton/SidebarButton";
import { Link } from "react-router-dom";

function Sidebar() {

  return (
    <div className="Sidebar px-0 px-lg-2 m-0 col-xl">
      <div className="d-flex flex-column mt-3">
        <Link to="/" className="text-decoration-none">
          <SidebarButton
            icon={<i className="bi bi-house-door-fill"></i>}
            label="Home"
          />
        </Link>
        <SidebarButton icon={<i className="bi bi-fire"></i>} label="Trending" />
        <SidebarButton
          icon={<i className="bi bi-collection-play"></i>}
          label="Subscriptions"
          onClick={null}
        />
        <SidebarButton
          icon={<i className="bi bi-caret-right-square"></i>}
          label="Shorts"
          onClick={null}
        />
        <hr className="ms-2 text-secondary border-2" />
        <Link to="/create" className="text-decoration-none">
          <SidebarButton
            icon={<i className="bi bi-plus-square"></i>}
            label="Create"
          />
        </Link>
      </div>
    </div>
  );
}

export default Sidebar;
