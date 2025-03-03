package com.example.youtube_android.api;

import com.example.youtube_android.api.requests.VideoRequest;
import com.example.youtube_android.api.responses.UpdateVideoResponse;
import com.example.youtube_android.api.responses.VideoResponse;
import com.example.youtube_android.entities.Video;

import java.util.List;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Part;
import retrofit2.http.Path;

public interface VideoApi {
    @GET("api/videos/")
    Call<List<Video>> getVideos(@Header("Authorization") String token);

    @POST("api/users/{userId}/videos/{videoId}")
    Call<VideoResponse> viewVideo(@Path("userId") String userId, @Path("videoId") String videoId, @Header("Authorization") String token);

    @POST("api/videos/search")
    Call<List<Video>> searchVideos(@Body String query);

    @GET("api/users/{userId}/videos")
    Call<List<Video>> getUserVideos(@Path("userId") String userId);

    @GET("api/users/{userId}/videos/{videoId}")
    Call<Video> getVideo(@Path("userId") String userId, @Path("videoId") String videoId);

    /**
     * Uploads a video to the server
     *
     * @param userId The user ID
     * @param token  The user's token. **IMPORTANT** Must be a string of the form "Bearer `TOKEN`"
     * @param json   Serialized JSON containing additional request data
     * @param video  The video file
     * @return The uploaded video
     */
    @Multipart
    @POST("api/users/{userId}/videos")
    Call<Video> uploadVideo(@Path("userId") String userId, @Header("Authorization") String token, @Part("json") RequestBody json, @Part MultipartBody.Part video, @Part MultipartBody.Part thumbnail);

    @PUT("api/users/{userId}/videos/{videoId}")
    Call<UpdateVideoResponse> updateVideo(@Path("userId") String userId, @Path("videoId") String videoId, @Header("Authorization") String token, @Body VideoRequest videoRequest);

    @DELETE("api/users/{userId}/videos/{videoId}")
    Call<VideoResponse> deleteVideo(@Path("userId") String userId, @Path("videoId") String videoId, @Header("Authorization") String token);
}