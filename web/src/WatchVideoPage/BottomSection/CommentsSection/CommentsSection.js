import { getCommentError } from "./Validation.js";
import { useContext, useEffect, useState } from "react";
import { CurrentUserContext } from "../../../App";
import { Button, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Comment from "./Comment.js";
import { fetchComments, addComment } from "../../../axios/dataAccess.js";

function CommentsSection({ video }) {
  const { currentUser } = useContext(CurrentUserContext);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [commentError, setCommentError] = useState("Comment is required");
  const navigate = useNavigate();

  useEffect(() => {
    async function getComments() {
      try {
        const commentsData = await fetchComments(null, video.id);
        setComments(commentsData);
      } catch (error) {
        console.error("Error fetching comments:", error);
        setComments([]);
      }
    }
    getComments();
  }, [video.id]);

  const onSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();

    if (currentUser == null) {
      navigate("/login");
      return;
    }

    if (form.checkValidity() === false) {
      return;
    }
    addCommentToVideo();

    async function addCommentToVideo() {
      const userId = currentUser.user.id;
      const token = currentUser.token;
      try {
        const Comment = await addComment(userId, video.id, { text }, token);
        setComments([...comments, Comment]);
        setText("");
      } catch (error) {
        console.error("Error adding comment:", error);
        setComments([]);
      }
    }
  };

  return (
    <div className="w-100">
      <h3 className="d-flex p-4">{comments.length} Comments</h3>
      <Form noValidate onSubmit={onSubmit}>
        <Form.Group controlId="Comment" formFloating className="mb-4">
          <Form.Control
            as="textarea"
            type="text"
            name="comment"
            style={{ height: "100px" }}
            value={text}
            placeholder="Add a comment..."
            pattern={"^.{1, 70}$"}
            onChange={(e) => {
              setText(e.target.value);
              setCommentError(getCommentError(e.target.value));
            }}
            maxLength={500}
            required
          />
          <Form.Control.Feedback type="invalid">
            {commentError}
          </Form.Control.Feedback>
        </Form.Group>
        <div className="">
          <Button type="submit" className="rounded-pill">
            Comment
          </Button>
        </div>
      </Form>
      {comments.map((comment) => (
        <Comment
          key={comment.id}
          videoId={video.id}
          comment={comment}
          comments={comments}
          setComments={setComments}
        />
      ))}
    </div>
  );
}

export default CommentsSection;
