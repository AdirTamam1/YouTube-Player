import { useNavigate } from "react-router-dom";
import { useContext, useEffect, useRef, useState } from "react";
import { CurrentUserContext } from "../App";
import {
  CloseButton,
  Form,
  FloatingLabel,
  Row,
  Col,
  Image,
  Button,
} from "react-bootstrap";
import "./CreateVideoPage.css";
import { getTitleError, getDescriptionError } from "./Validation";
import { addVideo } from "../axios/dataAccess";

function CreateVideoPage({ videos, setVideos }) {
  const { currentUser } = useContext(CurrentUserContext);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState("Title is required");
  const [description, setDescription] = useState("");
  const [descriptionError, setDescriptionError] = useState(
    "Description is required"
  );
  const [videoSelected, setVideoSelected] = useState(null);
  const [videoSelectedError, setVideoSelectedError] =
    useState("No video selected");

  const [validated, setValidated] = useState(false);
  const videoTag = useRef(null);


  // Redirect to login page if user is not logged in
  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
    }
  });


  const onSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();
    setValidated(true);

    if (form.checkValidity() === false) {
      return;
    }

    // Create thumbnail
    const canvas = document.createElement("canvas");
    canvas.width = videoTag.current.videoWidth;
    canvas.height = videoTag.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoTag.current, 0, 0, videoTag.current.videoWidth, videoTag.current.videoHeight);
    const thumbnailURL = canvas.toDataURL("image/jpeg");

    async function CreateVideo() {
      try {
        const userId = currentUser.user.id;
        const token = currentUser.token;
        // Convert thumbnail to blob
        const thumbnailBlob = await fetch(thumbnailURL).then(res => res.blob());
        const thumbnailFile = new File([thumbnailBlob], "thumbnail.jpg", { type: "image/jpeg" });
        await addVideo(userId, {title, description}, videoSelected, thumbnailFile, token);
        navigate("/");
      } catch (error) {
        if (error.response && error.response.data) {
          setVideoSelectedError(error.response.data.message);
        } else {
          setVideoSelectedError("An error occurred. Please try again later.");
        }
      }
    }
  
    CreateVideo();
    // const newVideo = {
    //   id: videos.length + 1,
    //   title: title,
    //   description: description,
    //   authorId: currentUser.id,
    //   video: videoSelected,
    //   thumbnail: thumbnail,
    //   views: 0,
    //   likes: 0,
    //   date: new Date().getTime(),
    //   comments: [],
    // };
    // setVideos([...videos, newVideo]);
    // navigate("/");
  };

  const onClose = () => {
    navigate("/");
  };

  return (
    <div className="bg-body-secondary d-flex justify-content-center align-items-start">
      <div className="card shadow my-5 p-3 px-5 pb-5" id="create-page">
        <CloseButton
          className="position-absolute top-0 start-0 m-3"
          onClick={onClose}
        />
        <div className="card-body">
          <h1 className="card-title my-5 fs-2 fw-bold text-primary">
            Create New Video
          </h1>
          <Row className="g-5">
            <Col lg={6}>
              {videoSelected ? (
                <video
                  id="video-preview"
                  ref={videoTag}
                  key={URL.createObjectURL(videoSelected)}
                  width="100%"
                  height="auto"
                  controls
                >
                  <source src={URL.createObjectURL(videoSelected)} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <div className="ratio ratio-16x9">
                  <div className="d-flex align-items-center justify-content-center bg-body-tertiary border rounded shadow-sm">
                    <Image src="path_to_your_icon" alt="" />
                    <p className="text-body-tertiary fs-3">No video selected</p>
                  </div>
                </div>
              )}
            </Col>
            <Col lg={6} className="text-start">
              <Form
                noValidate
                validated={validated}
                onSubmit={onSubmit}
              >
                <Form.Group controlId="title" formFloating className="mb-4">
                  <FloatingLabel label="Title">
                    <Form.Control
                      type="text"
                      name="title"
                      placeholder="Title"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setTitleError(getTitleError(e.target.value));
                      }}
                      maxLength={70}
                      required
                      isValid={titleError === ""}
                      isInvalid={validated && titleError !== ""}
                    />
                    <Form.Control.Feedback type="invalid">
                      {titleError}
                    </Form.Control.Feedback>
                  </FloatingLabel>
                </Form.Group>
                <Form.Group controlId="description" className="mb-4">
                  <FloatingLabel label="Description">
                    <Form.Control
                      as="textarea"
                      name="description"
                      placeholder="Description"
                      style={{ height: "200px" }}
                      value={description}
                      pattern={"^.{1, 70}$"}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setDescriptionError(
                          getDescriptionError(e.target.value)
                        );
                      }}
                      maxLength={1000}
                      required
                      isValid={descriptionError === ""}
                      isInvalid={validated && descriptionError !== ""}
                    />
                    <Form.Control.Feedback type="invalid">
                      {descriptionError}
                    </Form.Control.Feedback>
                  </FloatingLabel>
                </Form.Group>
                <Form.Group controlId="video" className="mb-4">
                  <Form.Label>Select Video</Form.Label>
                  <Form.Control
                    type="file"
                    accept="video/mp4"
                    onChange={(e) => {
                      setVideoSelected(e.target.files[0]);
                      setVideoSelectedError("");
                    }}
                    required
                    isValid={videoSelectedError === ""}
                    isInvalid={validated && videoSelectedError !== ""}
                  />
                  <Form.Control.Feedback type="invalid">
                    {videoSelectedError}
                  </Form.Control.Feedback>
                </Form.Group>
                <div className="d-flex justify-content-center">
                  <Button type="submit">Create</Button>
                </div>
              </Form>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
}

export default CreateVideoPage;
