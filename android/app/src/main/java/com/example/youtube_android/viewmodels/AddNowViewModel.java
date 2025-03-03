package com.example.youtube_android.viewmodels;


import androidx.lifecycle.LiveData;

import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;


import com.example.youtube_android.api.responses.VideoResponse;

import com.example.youtube_android.repositories.VideosRepository;

public class AddNowViewModel extends ViewModel {

    private final VideosRepository videoRepository;
    private MutableLiveData<VideoResponse> videoResponseLiveData;

    public AddNowViewModel() {
        videoRepository = new VideosRepository();
        videoResponseLiveData = new MutableLiveData<>();
    }

    public LiveData<VideoResponse> getVideoResponse() {
        return videoResponseLiveData;
    }

    public void uploadVideo(String userId, String token, String title, String description, String videoPath, String thumbnailPath) {
        videoRepository.uploadVideo(userId, token, title, description, videoPath, thumbnailPath).observeForever(videoResponse -> {
            videoResponseLiveData.postValue(videoResponse);
        });
    }
}

