package com.example.youtube_android.viewmodels;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.example.youtube_android.api.responses.CommentResponse;
import com.example.youtube_android.entities.Comment;
import com.example.youtube_android.repositories.CommentsRepository;

import java.util.List;

public class CommentViewModel extends ViewModel {

    private CommentsRepository commentsRepository;
    private MutableLiveData<CommentResponse> commentResponseLiveData;



    private String userId;
    private String videoId;

    public CommentViewModel() {
        commentResponseLiveData = new MutableLiveData<>();
    }

    public void init(String userId, String videoId) {
        this.userId = userId;
        this.videoId = videoId;
        this.commentsRepository = new CommentsRepository(userId, videoId);
    }

    public LiveData<CommentResponse> addComment(String userId, String videoId, String token, String text) {
        return commentsRepository.createComment(userId, videoId, token, text);
    }

    public LiveData<CommentResponse> removeComment(String userId, String videoId, String commentId, String token) {
        return commentsRepository.deleteComment(userId, videoId, commentId, token);
    }

    public LiveData<CommentResponse> editComment(String userId, String videoId, String commentId, String token, String text) {
        return commentsRepository.updateComment(userId, videoId, commentId, token, text);
    }

    public LiveData<List<Comment>> get(){
            return commentsRepository.getComments();

    }

    public void refresh() {
        commentsRepository.refresh();
    }

}