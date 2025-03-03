package com.example.youtube_android.api.requests;

import com.google.gson.Gson;

public class VideoRequest {
    private String title;
    private String description;

    public VideoRequest(String title, String description) {
        this.title = title;
        this.description = description;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String serialize() {
        Gson gson = new Gson();
        return gson.toJson(this);
    }
}
