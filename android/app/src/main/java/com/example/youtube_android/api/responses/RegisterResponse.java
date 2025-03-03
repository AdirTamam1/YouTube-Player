package com.example.youtube_android.api.responses;

import com.example.youtube_android.entities.User;

public class RegisterResponse {
    private User User;
    private String message;

    public RegisterResponse(User User, String message) {
        this.User = User;
        this.message = message;
    }

    public User getUser() {
        return User;
    }

    public void setUser(User user) {
        User = user;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
