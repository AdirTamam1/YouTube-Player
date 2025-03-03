import "./DisplayName.css";

function DisplayName({ user, size }) {
  const { displayName } = user;

  return (
    <>
      {size==="xs" ? (
        <h6 className="text-primary display-name-xs fw-bold m-0 text-truncate w-100">
          {displayName}
        </h6>
      ) : size === "sm" ? (
        <h6 className="text-primary display-name-sm fw-bold m-0 text-truncate w-100">
          {displayName}
        </h6>
      ) : size === "md" ? (
        <h5 className="text-primary display-name-md fw-bold m-0 text-truncate w-100">
          {displayName}
        </h5>
      ) : (
        <h2 className="text-primary display-name-lg fw-bold m-0 text-truncate w-100">
          {displayName}
        </h2>
      )}
    </>
  );
}

export default DisplayName;
