package com.example.youtube_android.api.responses;

import com.example.youtube_android.entities.Video;

public class VideoResponse {
    private Video video;
    private String message;
    private String error;

    public VideoResponse(Video video, String message, String error) {
        this.video = video;
        this.message = message;
        this.error = error;
    }

    public VideoResponse(Video video) {
        this(video, null, null);
    }

    public VideoResponse(Video video, String message) {
        this(video, message, null);
    }

    public Video getVideo() {
        return video;
    }

    public String getMessage() {
        return message;
    }

    public String getError() {
        return error;
    }
}
