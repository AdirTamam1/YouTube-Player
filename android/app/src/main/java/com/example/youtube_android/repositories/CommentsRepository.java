package com.example.youtube_android.repositories;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import com.example.youtube_android.api.CommentApi;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.api.requests.CommentRequest;
import com.example.youtube_android.api.responses.CommentResponse;
import com.example.youtube_android.dao.CommentDao;
import com.example.youtube_android.database.AppDatabase;
import com.example.youtube_android.entities.Comment;
import com.google.gson.Gson;

import java.io.IOException;
import java.util.LinkedList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CommentsRepository {
    //    private CommentDao CommentDao;
    private com.example.youtube_android.api.CommentApi CommentApi;
    private CommentDao CommentDao;
    private CommentListData commentListData;

    public CommentsRepository(String videoId, String userId) {
        this.CommentApi = RetrofitClient.getInstance().create(com.example.youtube_android.api.CommentApi.class);
        this.CommentDao = AppDatabase.getDatabase(null).commentDao();
        this.commentListData = new CommentListData(videoId, userId);
    }

    public LiveData<List<Comment>> getComments() {
        return commentListData;
    }

    public void refresh() {
        commentListData.fetchFromDatabase();
        commentListData.fetchFromServer();
    }



    public LiveData<Comment> getComment(String CommentId, String videoId) {
        return new CommentData(CommentId, videoId);
    }

    public LiveData<CommentResponse> createComment(String userId, String videoId, String token, String text) {
        MutableLiveData<CommentResponse> CommentResponseLiveData = new MutableLiveData<>();

        CommentRequest CommentRequest = new CommentRequest(text);
        CommentApi.uploadComment(userId, videoId, "Bearer " + token, CommentRequest).enqueue(new retrofit2.Callback<Comment>() {
            @Override
            public void onResponse(retrofit2.Call<Comment> call, retrofit2.Response<Comment> response) {
                if (response.isSuccessful() && response.body() != null) {
                    Comment comment = response.body();
                    CommentResponse commentResponse = new CommentResponse(comment);
                    CommentResponseLiveData.postValue(commentResponse);
                    new Thread(() -> CommentDao.insert(comment)).start();
                } else {
                    try {
                        String error = response.errorBody().string();
                        CommentResponseLiveData.postValue(new Gson().fromJson(error, CommentResponse.class));
                    } catch (IOException e) {
                        e.printStackTrace();
                        CommentResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<Comment> call, Throwable t) {
                CommentResponseLiveData.postValue(null);
            }
        });

        return CommentResponseLiveData;
    }

    public LiveData<CommentResponse> deleteComment(String userId, String videoId, String commentId, String token) {
        MutableLiveData<CommentResponse> commentResponseLiveData = new MutableLiveData<>();

        CommentApi.deleteComment(userId, videoId, commentId, "Bearer " + token).enqueue(new Callback<CommentResponse>() {
            @Override
            public void onResponse(Call<CommentResponse> call, Response<CommentResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    commentResponseLiveData.postValue(response.body());
                    new Thread(() -> CommentDao.deleteCommentById(commentId)).start();
                } else {
                    try {
                        String error = response.errorBody().string();
                        commentResponseLiveData.postValue(new Gson().fromJson(error, CommentResponse.class));
                    } catch (IOException e) {
                        e.printStackTrace();
                        commentResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(Call<CommentResponse> call, Throwable t) {
                commentResponseLiveData.postValue(null);
            }
        });

        return commentResponseLiveData;
    }

    public LiveData<CommentResponse> updateComment(String userId, String videoId, String commentId, String token, String text) {
        MutableLiveData<CommentResponse> CommentResponseLiveData = new MutableLiveData<>();

        CommentRequest CommentRequest = new CommentRequest(text);

        CommentApi.updateComment(userId, videoId, commentId, "Bearer "+ token, CommentRequest).enqueue(new retrofit2.Callback<Comment>() {
            @Override
            public void onResponse(retrofit2.Call<Comment> call, retrofit2.Response<Comment> response) {
                if (response.isSuccessful() && response.body() != null) {
                    Comment comment = response.body();
                    CommentResponse commentResponse = new CommentResponse(comment);
                    CommentResponseLiveData.postValue(commentResponse);
                    new Thread(() -> CommentDao.insert(comment)).start();
                } else {
                    try {
                        String error = response.errorBody().string();
                        CommentResponseLiveData.postValue(new Gson().fromJson(error, CommentResponse.class));
                    } catch (IOException e) {
                        e.printStackTrace();
                        CommentResponseLiveData.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<Comment> call, Throwable t) {
                CommentResponseLiveData.postValue(null);
            }
        });

        return CommentResponseLiveData;
    }

    class CommentListData extends MutableLiveData<List<Comment>> {
        private String userId;
        private String videoId;

        public CommentListData(String userId, String videoId) {
            this.videoId = videoId;
            this.userId = userId;
        }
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
            CommentApi.getComments(userId, videoId).enqueue(new retrofit2.Callback<List<Comment>>() {
                @Override
                public void onResponse(retrofit2.Call<List<Comment>> call, retrofit2.Response<List<Comment>> response) {
                    if (response.body() == null) {
                        postValue(new LinkedList<>());
                        return;
                    }
                    postValue(response.body());
                    new Thread(() -> CommentDao.insertAll(response.body())).start();
                }

                @Override
                public void onFailure(retrofit2.Call<List<Comment>> call, Throwable t) {
                    postValue(new LinkedList<>());
                }
            });
        }

        protected void fetchFromDatabase() {
            new Thread(() -> {
                List<Comment> Comments = CommentDao.getCommentsByVideoId(videoId);
                postValue(Comments);
            }).start();
        }
    }

    class CommentData extends MutableLiveData<Comment> {
        private String CommentId;
        private String videoId;

        public CommentData(String CommentId, String videoId) {
            this.CommentId = CommentId;
        }

        @Override
        protected void onActive() {
            super.onActive();
            fetchFromServer();
        }

        protected void fetchFromServer() {
            // UserId is unknown
            CommentApi.getComment(null, videoId, CommentId).enqueue(new retrofit2.Callback<Comment>() {
                @Override
                public void onResponse(retrofit2.Call<Comment> call, retrofit2.Response<Comment> response) {
                    if (response.body() == null) {
                        postValue(null);
                        return;
                    }
                    postValue(response.body());
                }

                @Override
                public void onFailure(retrofit2.Call<Comment> call, Throwable t) {
                    postValue(null);
                }
            });
        }

        protected void fetchFromDatabase() {
            new Thread(() -> {
                Comment Comment = CommentDao.getCommentById(CommentId);
                postValue(Comment);
            }).start();
        }
    }
}
