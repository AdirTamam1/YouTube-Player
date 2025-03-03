import { useContext, useEffect, useState } from "react";
import UserLabel from "../../../Components/UserLabel/UserLabel";
import CommentDropdown from "./CommentDropdown";
import { CurrentUserContext } from "../../../App";
import { fetchUserById } from "../../../axios/dataAccess";

function Comment({ videoId, comment, comments, setComments }) {
  const { currentUser } = useContext(CurrentUserContext);
  const [author, setAuthor] = useState(null);
  useEffect(() => {
    async function getUserName() {
      try {
        console.log("Fetching user with id:", comment.authorId);
        const user = await fetchUserById(comment.authorId);
        setAuthor(user);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    }
    getUserName();
  }, [comment.authorId]);
  return (
    <div className="p-2 my-2 d-flex justify-content-between w-100">
      {author ? (
        <div>
          <UserLabel user={author} size="sm" />
          <p className="m-1 ms-2 text-start">{comment.text}</p>{" "}
        </div>
      ) : null}

      {currentUser != null && currentUser.user.id === comment.authorId && (
        <div className="mt-1 me-1">
          <CommentDropdown
            videoId={videoId}
            comment={comment}
            comments={comments}
            setComments={setComments}
          />
        </div>
      )}
    </div>
  );
}

export default Comment;
