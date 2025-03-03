
export function getTitleError(title) {
  if (title.length === 0) {
    return "Title is required";
  } else if (title.length > 70) {
    return "Title must be less than 70 characters";
  }
  return "";
};

export function getDescriptionError(description) {
  if (description.length === 0) {
    return "Description is required";
  } else if (description.length > 1000) {
    return "Description must be less than 1000 characters";
  }
  return "";
};