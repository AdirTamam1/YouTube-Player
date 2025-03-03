package com.example.youtube_android.api;

import com.example.youtube_android.api.requests.CommentRequest;
import com.example.youtube_android.api.responses.CommentResponse;
import com.example.youtube_android.entities.Comment;

import java.util.List;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Path;



public interface CommentApi {
    @GET("api/users/{userId}/videos/{videoId}/comments")
    Call<List<Comment>> getComments(@Path("userId") String userId, @Path("videoId") String videoId);

    @GET("api/users/{userId}/videos/{videoId}/comments/{commentId}")
    Call<Comment> getComment(@Path("userId") String userId, @Path("videoId") String videoId, @Path("commentId") String commentId);

    @POST("api/users/{userId}/videos/{videoId}/comments")
    Call<Comment> uploadComment(@Path("userId") String userId, @Path("videoId") String videoId, @Header("Authorization") String token, @Body CommentRequest commentRequest);

    @PUT("api/users/{userId}/videos/{videoId}/comments/{commentId}")
    Call<Comment> updateComment(@Path("userId") String userId, @Path("videoId") String videoId, @Path("commentId") String commentId,  @Header("Authorization") String token, @Body CommentRequest commentRequest);

    @DELETE("api/users/{userId}/videos/{videoId}/comments/{commentId}")
    Call<CommentResponse> deleteComment(@Path("userId") String userId, @Path("videoId") String videoId, @Path("commentId") String commentId, @Header("Authorization") String token);
}
