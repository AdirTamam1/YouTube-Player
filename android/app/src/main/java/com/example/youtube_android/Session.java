package com.example.youtube_android;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.example.youtube_android.entities.User;
import com.example.youtube_android.entities.Video;

public class Session {
    private static Session instance;
    private boolean initialized = false;
    private Video currentVideo = null;
    private User currentUser = null;
    private final Context context;
    private boolean isNightMode;
    private String token;
    private static final String PREFS_NAME = "app_prefs";
    private static final String NIGHT_MODE_KEY = "night_mode";

    private String videoId;

    private Session(Context context) {
        this.context = context.getApplicationContext();
        SharedPreferences prefs = this.context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        isNightMode = prefs.getBoolean(NIGHT_MODE_KEY, false);
    }

    public static synchronized Session getInstance(Context context) {
        if (instance == null) {
            instance = new Session(context);
        }
        return instance;
    }

    public void initialLoad() {
        if (initialized) {
            Log.d("Session", "Already initialized");
            return;
        }
        Log.d("Session", "processing initialization");
        initialized = true;
    }

    public void setNightMode(boolean isNightMode) {
        this.isNightMode = isNightMode;
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        editor.putBoolean(NIGHT_MODE_KEY, isNightMode);
        editor.apply();
    }

    public boolean isNightMode() {
        return isNightMode;
    }

    public void setCurrentVideo(Video video) {
        this.currentVideo = video;
    }

    @Nullable
    public Video getCurrentVideo() {
        return currentVideo;
    }

    public void setCurrentUser(@NonNull User user) {
        this.currentUser = user;
    }

    @Nullable
    public User getCurrentUser() {
        return currentUser;
    }

    public String getToken() {
        return token;
    }

    public String getVideoIdS() {
        return videoId;
    }

    public void setVideoIdS(String videoId) {
         this.videoId=videoId;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
