package com.example.youtube_android.api.responses;

import com.example.youtube_android.entities.Video;

public class UpdateVideoResponse {
    private boolean success;
    private Video updatedVideo;

    public boolean isSuccess() {
        return success;
    }

    public Video getUpdatedVideo() {
        return updatedVideo;
    }
}
