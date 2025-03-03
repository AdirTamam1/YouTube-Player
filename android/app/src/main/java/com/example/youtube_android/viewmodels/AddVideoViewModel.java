package com.example.youtube_android.viewmodels;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MediatorLiveData;
import androidx.lifecycle.ViewModel;

import com.example.youtube_android.entities.Video;
import com.example.youtube_android.repositories.VideosRepository;

import java.util.LinkedList;
import java.util.List;

public class AddVideoViewModel extends ViewModel {
    private final VideosRepository videosRepository;
    private final MediatorLiveData<List<Video>> userVideos;
    private String userId;


    public AddVideoViewModel() {
        videosRepository = new VideosRepository();
        userVideos = new MediatorLiveData<>();
    }

    public void setUserId(String userId) {
        this.userId = userId;
        loadVideos();
    }

    public LiveData<List<Video>> getUserVideos() {
        return userVideos;
    }

    private void loadVideos() {
        userVideos.addSource(videosRepository.getVideos(), videos -> {
             List<Video> filtered = new LinkedList<>();
             for (Video video : videos) {
                 if (video.getAuthorId().equals(userId)) {
                     filtered.add(video);
                 }
             }
            userVideos.postValue(filtered);
        });
    }
}
