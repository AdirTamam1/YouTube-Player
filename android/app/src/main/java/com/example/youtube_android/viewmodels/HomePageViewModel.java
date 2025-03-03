package com.example.youtube_android.viewmodels;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MediatorLiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.example.youtube_android.entities.Video;
import com.example.youtube_android.repositories.VideosRepository;

import java.util.LinkedList;
import java.util.List;

public class HomePageViewModel extends ViewModel {
    private VideosRepository videosRepository;
    private LiveData<List<Video>> videos;
    private MediatorLiveData<List<Video>> filteredVideos = new MediatorLiveData<>();
    private MutableLiveData<String> searchQuery = new MutableLiveData<>("");

    public HomePageViewModel() {
        videosRepository = new VideosRepository();
        videos = videosRepository.getVideos();

        // Observe the videos LiveData
        filteredVideos.addSource(videos, videos -> filterVideos());

        // Observe the search query LiveData
        filteredVideos.addSource(searchQuery, query -> filterVideos());
    }

    private void filterVideos() {
        String query = searchQuery.getValue() != null ? searchQuery.getValue().toLowerCase() : "";
        if (videos.getValue() == null) {
            filteredVideos.setValue(new LinkedList<>());
            return;
        }
        List<Video> inputList = videos.getValue();
        List<Video> filteredList = new LinkedList<>();
        for (Video video : inputList) {
            if (video.getTitle().toLowerCase().contains(query)) {
                filteredList.add(video);
            }
        }
        filteredVideos.setValue(filteredList);
    }

    public LiveData<List<Video>> get() {
        return filteredVideos;
    }

    public void refresh() {
        videosRepository.refresh();
    }

    public void setSearchQuery(String searchQuery) {
        this.searchQuery.setValue(searchQuery.toLowerCase());
    }
}
