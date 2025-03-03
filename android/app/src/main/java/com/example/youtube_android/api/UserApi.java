package com.example.youtube_android.api;

import com.example.youtube_android.api.requests.LoginRequest;
import com.example.youtube_android.api.responses.LoginResponse;
import com.example.youtube_android.entities.User;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Part;
import retrofit2.http.Path;



public interface UserApi {
    @POST("api/tokens/")
    Call<LoginResponse> login(@Body LoginRequest loginRequest);

    @POST("api/users/")
    @Multipart
    Call<User> register(
            @Part("json") RequestBody json,
            @Part MultipartBody.Part pfp
    );



    @GET("api/users/{id}")
    Call<User> getUser(@Path("id") String userId);

    @PUT("api/users/{id}")
    @Multipart
    Call<User> updateUser(
            @Path("id") String userId,
            @Part String json,
            @Part MultipartBody.Part pfp
    );

    @DELETE("api/users/{id}")
    Call<Void> deleteUser(@Path("id") String userId);
}
