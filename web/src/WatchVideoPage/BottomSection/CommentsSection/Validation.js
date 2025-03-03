export function getCommentError(comment) {
  if (comment.length === 0) {
    return "Comment is required";
  } else if (comment.length > 500) {
    return "Comment must be less than 500 characters";
  }
  return "";
};