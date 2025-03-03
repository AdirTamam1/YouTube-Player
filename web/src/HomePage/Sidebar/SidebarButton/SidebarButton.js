import "./SidebarButton.css";


function SidebarButton({ icon, label, onClick }) {
  return (
    <button onClick={onClick} class="sidebar-button btn btn-transparent-primary fs-5 p-2 ps-lg-3 b m-1 d-flex justify-content-center justify-content-lg-start align-items-center">
      {icon}
      <span className="sidebar-button-label ms-2 d-none d-lg-inline-block text-start">{label}</span>
    </button>
  );
}

export default SidebarButton;
