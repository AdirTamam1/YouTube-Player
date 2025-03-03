package com.example.youtube_android.api.responses;

import com.example.youtube_android.entities.User;

public class LoginResponse {
    private String token;
    private User user;
    private String message;

    public LoginResponse(String token, User user, String message) {
        this.token = token;
        this.user = user;
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public User getUser() {
        return user;
    }

    public String getMessage() {
        return message;
    }
}
