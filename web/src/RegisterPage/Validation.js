export const validateUsername = (name) => {
  if (!name) {
    return "Username is required.";
  }
  if (name.length < 3) {
    return "Username must be at least 3 characters.";
  }
  if (name.length > 20) {
    return "Username must be at most 20 characters.";
  }

  if (!/^[a-zA-Z0-9]{3,20}$/.test(name)) {
    return "Username must only contain letters and numbers";
  }
  return "";
};


export const validateDisplayName = (name) => {
  if (!name) {
    return "Display name is required.";
  }
  if (name.length < 3) {
    return "Display name must be at least 3 characters.";
  }
  if (name.length > 30) {
    return "Display name must be at most 30 characters.";
  }
  if (!/^[a-zA-Z0-9_.%#$*()& ]{3,30}$/.test(name)) {
    return "Display name must only contain simple characters";
  }
  return "";
};

export const validatePassword = (password) => {
  if (!password) {
    return "Password is required.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (password.length > 50) {
    return "Password must be at most 50 characters.";
  }
  if (!password.match(/[a-z]/)) {
    return "Password must contain a lowercase letter.";
  }
  if (!password.match(/[A-Z]/)) {
    return "Password must contain an uppercase letter.";
  }
  if (!password.match(/[0-9]/)) {
    return "Password must contain a number.";
  }
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,50}$/.test(password))
  {
    return "Password must contain a lowercase letter, an uppercase letter, a number, and be at least 8 characters.";
  }
  return "";
}