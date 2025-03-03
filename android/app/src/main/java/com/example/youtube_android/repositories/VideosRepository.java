package com.example.youtube_android.repositories;

import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import com.example.youtube_android.Session;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.api.VideoApi;
import com.example.youtube_android.api.requests.VideoRequest;
import com.example.youtube_android.api.responses.UpdateVideoResponse;
import com.example.youtube_android.api.responses.VideoResponse;
import com.example.youtube_android.dao.VideoDao;
import com.example.youtube_android.database.AppDatabase;
import com.example.youtube_android.entities.Video;
import com.google.gson.Gson;

import java.io.File;
import java.io.IOException;
import java.util.LinkedList;
import java.util.List;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class VideosRepository {
    //    private VideoDao videoDao;
    private VideoApi videoApi;
    private VideoDao videoDao;
    private VideoListData videoListData;

    public VideosRepository() {
        this.videoApi = RetrofitClient.getInstance().create(VideoApi.class);
        this.videoDao = AppDatabase.getDatabase(null).videoDao();
        this.videoListData = new VideoListData();
    }

    public LiveData<List<Video>> getVideos() {
        return videoListData;
    }

    public void refresh() {
        videoListData.fetchFromDatabase();
        videoListData.fetchFromServer();
    }

    public LiveData<Video> getVideo(String videoId) {
        return new VideoData(videoId);
    }

    public LiveData<VideoResponse> viewVideo(String userId, String videoId, String token) {
        MutableLiveData<VideoResponse> videoResponseLiveData = new MutableLiveData<>();
        videoApi.viewVideo(userId, videoId, token).enqueue(new Callback<VideoResponse>() {
            @Override
            public void onResponse(Call<VideoResponse> call, Response<VideoResponse> response) {
                if (response.isSuccessful()) {
                    videoResponseLiveData.postValue(response.body());
                } else {
                    try {
                        String errorBody = response.errorBody().string();
                        videoResponseLiveData.postValue(new Gson().fromJson(errorBody, VideoResponse.class));
                    } catch (Exception e) {
                        videoResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(Call<VideoResponse> call, Throwable t) {
                videoResponseLiveData.postValue(null);
            }
        });

        return videoResponseLiveData;
    }

    public LiveData<VideoResponse> uploadVideo(String userId, String token, String title, String description, String videoPath, String thumbnailPath) {
        MutableLiveData<VideoResponse> videoResponseLiveData = new MutableLiveData<>();

        File selectedVideoFile = videoPath != null ? new File(videoPath) : null;
        File selectedImageFile = thumbnailPath != null ? new File(thumbnailPath) : null;

        MultipartBody.Part video = null;
        if (selectedVideoFile != null && selectedVideoFile.exists()) {
            Log.d("VideosRepository", "File exists: " + selectedVideoFile.getAbsolutePath());
            video = MultipartBody.Part.createFormData("video", selectedVideoFile.getName(), RequestBody.create(MediaType.parse("video/*"), selectedVideoFile));
        } else {
            Log.d("VideosRepository", "File does not exist: " + (selectedVideoFile != null ? selectedVideoFile.getAbsolutePath() : "null"));
        }

        MultipartBody.Part thumbnail = null;
        if (selectedImageFile != null && selectedImageFile.exists()) {
            Log.d("VideosRepository", "File exists: " + selectedImageFile.getAbsolutePath());
            thumbnail = MultipartBody.Part.createFormData("thumbnail", selectedImageFile.getName(), RequestBody.create(MediaType.parse("image/*"), selectedImageFile));
        } else {
            Log.d("VideosRepository", "File does not exist: " + (selectedImageFile != null ? selectedImageFile.getAbsolutePath() : "null"));
        }

        String jsonString = "{\"title\": \"" + title + "\", \"description\": \"" + description + "\"}";
        RequestBody jsonPart = RequestBody.create(MediaType.parse("text/plain"), jsonString);

        videoApi.uploadVideo(userId, "Bearer " + token, jsonPart, video, thumbnail).enqueue(new Callback<Video>() {
            @Override
            public void onResponse(Call<Video> call, Response<Video> response) {
                if (response.isSuccessful() && response.body() != null) {
                    Video videoResponse = response.body();
                    VideoResponse videoResponseObj = new VideoResponse(videoResponse, null);
                    videoResponseLiveData.postValue(videoResponseObj);
                    new Thread(() -> videoDao.insert(videoResponse)).start();
                    Log.d("VideosRepository", "Upload successful: " + videoResponse);
                } else {
                    try {
                        String errorBody = response.errorBody().string();
                        videoResponseLiveData.postValue(new Gson().fromJson(errorBody, VideoResponse.class));
                        Log.d("VideosRepository", "Upload failed: " + errorBody);
                    } catch (IOException e) {
                        e.printStackTrace();
                        videoResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(Call<Video> call, Throwable t) {
                Log.d("VideosRepository", "Upload error: " + t.getMessage());
                videoResponseLiveData.postValue(null);
            }
        });

        return videoResponseLiveData;
    }


    public LiveData<VideoResponse> updateVideo(String userId, String token, String videoId, String title, String description) {
        MutableLiveData<VideoResponse> videoResponseLiveData = new MutableLiveData<>();

        VideoRequest videoRequest = new VideoRequest(title, description);

        token = "Bearer " + token;

        videoApi.updateVideo(userId, videoId, token, videoRequest).enqueue(new retrofit2.Callback<UpdateVideoResponse>() {
            @Override
            public void onResponse(retrofit2.Call<UpdateVideoResponse> call, retrofit2.Response<UpdateVideoResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    Video updatedVideo = response.body().getUpdatedVideo();
                    if (updatedVideo != null) {
                        videoResponseLiveData.postValue(new VideoResponse(updatedVideo, null, null));
                        new Thread(() -> videoDao.insert(updatedVideo)).start();
                    } else {
                        videoResponseLiveData.postValue(null);
                    }
                } else {
                    try {
                        String errorBody = response.errorBody().string();
                        videoResponseLiveData.postValue(new Gson().fromJson(errorBody, VideoResponse.class));
                    } catch (Exception e) {
                        videoResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<UpdateVideoResponse> call, Throwable t) {
                videoResponseLiveData.postValue(null);
            }
        });

        return videoResponseLiveData;
    }


    public LiveData<VideoResponse> deleteVideo(String userId, String token, String videoId) {
        MutableLiveData<VideoResponse> videoResponseLiveData = new MutableLiveData<>();
        token = "Bearer " + token;

        videoApi.deleteVideo(userId, videoId, token).enqueue(new retrofit2.Callback<VideoResponse>() {
            @Override
            public void onResponse(retrofit2.Call<VideoResponse> call, retrofit2.Response<VideoResponse> response) {
                if (response.isSuccessful()) {
                    videoResponseLiveData.postValue(response.body());
                    new Thread(() -> videoDao.deleteVideoById(videoId));
                } else {
                    try {
                        String errorBody = response.errorBody().string();
                        videoResponseLiveData.postValue(new Gson().fromJson(errorBody, VideoResponse.class));
                    } catch (Exception e) {
                        videoResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<VideoResponse> call, Throwable t) {
                videoResponseLiveData.postValue(null);
            }
        });

        return videoResponseLiveData;
    }


    class VideoListData extends MutableLiveData<List<Video>> {
        @Override
        protected void onActive() {
            super.onActive();

            if (getValue() != null) {
                setValue(new LinkedList<>());
                fetchFromDatabase();
            }

            fetchFromServer();
        }

        protected void fetchFromServer() {
            Session session = Session.getInstance(null);
            String token = session.getToken();
            videoApi.getVideos(token).enqueue(new retrofit2.Callback<List<Video>>() {
                @Override
                public void onResponse(retrofit2.Call<List<Video>> call, retrofit2.Response<List<Video>> response) {
                    postValue(response.body());
                    new Thread(() -> videoDao.insertAll(response.body())).start();
                }

                @Override
                public void onFailure(retrofit2.Call<List<Video>> call, Throwable t) {
                    postValue(new LinkedList<>());
                }
            });
        }

        protected void fetchFromDatabase() {
            new Thread(() -> {
                List<Video> videos = videoDao.getAllVideos();
                postValue(videos);
            }).start();
        }
    }

    class VideoData extends MutableLiveData<Video> {
        private String videoId;

        public VideoData(String videoId) {
            this.videoId = videoId;
        }

        @Override
        protected void onActive() {
            super.onActive();
            fetchFromServer();
        }

        protected void fetchFromServer() {
            // UserId is unknown
            videoApi.getVideo("", videoId).enqueue(new retrofit2.Callback<Video>() {
                @Override
                public void onResponse(retrofit2.Call<Video> call, retrofit2.Response<Video> response) {
                    postValue(response.body());
                }

                @Override
                public void onFailure(retrofit2.Call<Video> call, Throwable t) {
                    postValue(null);
                }
            });
        }

        protected void fetchFromDatabase() {
            new Thread(() -> {
                Video video = videoDao.getVideoById(videoId);
                postValue(video);
            }).start();
        }
    }
}