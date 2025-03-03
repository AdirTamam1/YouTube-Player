export function getUserById(users, id) {
  id = parseInt(id);
  return users.find((user) => user.id === id);
}
