package com.example.youtube_android.entities;

import androidx.room.Entity;
import androidx.room.PrimaryKey;
import androidx.annotation.NonNull;

@Entity
public class User {
    @PrimaryKey
    @NonNull
    private String id;
    private String username;
    private String displayName;
    private String pfp;
    private int subscribers;

    // Getters
    public String getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getDisplayName() {
        return displayName;
    }

    public int getSubscribers() {
        return subscribers;
    }

    public String getPfp() {
        return pfp;
    }

    // Setters
    public void setId(String id) {
        this.id = id;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public void setSubscribers(int subscribers) {
        this.subscribers = subscribers;
    }

    public void setPfp(String pfp) {
        this.pfp = pfp;
    }
}
