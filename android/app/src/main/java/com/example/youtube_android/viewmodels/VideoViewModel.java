package com.example.youtube_android.viewmodels;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.example.youtube_android.api.responses.VideoResponse;
import com.example.youtube_android.repositories.VideosRepository;

public class VideoViewModel extends ViewModel {
    LiveData<VideoResponse> videoResponse = new MutableLiveData<>();
    VideosRepository videosRepository;

    public VideoViewModel() {
        videosRepository = new VideosRepository();
    }

    public LiveData<VideoResponse> updateVideo(String userId, String token, String videoId, String title, String description) {
        videoResponse = videosRepository.updateVideo(userId, token, videoId, title, description);
        return videoResponse;
    }

    public LiveData<VideoResponse> deleteVideo(String userId, String token, String videoId) {
        videoResponse = videosRepository.deleteVideo(userId, token, videoId);
        return videoResponse;
    }

    public LiveData<VideoResponse> viewVideo(String userId, String videoId, String token) {
        videoResponse = videosRepository.viewVideo(userId, videoId, token);
        return videoResponse;
    }
}