package com.example.youtube_android.api.responses;

import com.example.youtube_android.entities.Comment;

public class CommentResponse {
    Comment comment;
    String message;
    String error;

    public CommentResponse(Comment comment, String message, String error) {
        this.comment = comment;
        this.message = message;
        this.error = error;
    }

    public CommentResponse(Comment comment) {
        this(comment, null, null);
    }

    public CommentResponse(Comment comment, String message) {
        this(comment, message, null);
    }

    public Comment getComment() {
        return comment;
    }

    public String getMessage() {
        return message;
    }

    public String getError() {
        return error;
    }
}
