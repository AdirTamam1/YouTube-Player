function Username({ user }) {
  const username = user.username;

  return <h6 className="text-body-secondary m-1">@{username}</h6>;
}

export default Username;
