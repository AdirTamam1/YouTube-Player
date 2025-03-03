package com.example.youtube_android.repositories;

import android.net.Uri;
import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import com.example.youtube_android.Session;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.api.UserApi;
import com.example.youtube_android.api.requests.LoginRequest;
import com.example.youtube_android.api.responses.LoginResponse;
import com.example.youtube_android.api.responses.RegisterResponse;
import com.example.youtube_android.dao.UserDao;
import com.example.youtube_android.database.AppDatabase;
import com.example.youtube_android.entities.User;
import com.google.gson.Gson;

import java.io.File;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class UserRepository {
    private final UserDao userDao;
    private final UserApi userApi;

    private final Session session;

    public UserRepository() {
        this.userDao = AppDatabase.getDatabase(null).userDao();
        this.userApi = RetrofitClient.getInstance().create(UserApi.class);
        this.session = Session.getInstance(null);
    }

    public LiveData<User> getUser(String userId) {
        MutableLiveData<User> userLiveData = new MutableLiveData<>();

        userApi.getUser(userId).enqueue(new Callback<User>() {
            @Override
            public void onResponse(Call<User> call, Response<User> response) {
                if (response.isSuccessful() && response.body() != null) {
                    userLiveData.postValue(response.body());
                    new Thread(() -> userDao.insert(response.body())).start();
                } else {
                    userLiveData.postValue(null);
                }
            }

            @Override
            public void onFailure(Call<User> call, Throwable t) {
                userLiveData.postValue(null);
            }
        });

        return userLiveData;
    }



    public LiveData<RegisterResponse> register(String username, String password, String displayName, File pfpFile) {
        MutableLiveData<RegisterResponse> registerResponse = new MutableLiveData<>();

        MultipartBody.Part pfp = null;

        if (pfpFile != null && pfpFile.exists()) {
            Log.d("UserRepository", "File exists: " + pfpFile.getAbsolutePath());
            pfp = MultipartBody.Part.createFormData("pfp", pfpFile.getName(), RequestBody.create(MediaType.parse("image/*"), pfpFile));
        } else {
            Log.d("UserRepository", "File does not exist: " + (pfpFile != null ? pfpFile.getAbsolutePath() : "null"));
        }


        String json = "{\"username\": \"" + username + "\", \"password\": \"" + password + "\", \"displayName\": \"" + displayName + "\"}";
        RequestBody jsonPart = RequestBody.create(MediaType.parse("text/plain"), json);

        userApi.register(jsonPart, pfp).enqueue(new Callback<User>() {
            @Override
            public void onResponse(Call<User> call, Response<User> response) {
                if (response.isSuccessful() && response.body() != null) {
                    new Thread(() -> userDao.insert(response.body())).start();
                    registerResponse.postValue(new RegisterResponse(response.body(), null));
                } else {
                    try {
                        registerResponse.postValue(new Gson().fromJson(response.errorBody().string(), RegisterResponse.class));
                    } catch (Exception e) {
                        registerResponse.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(Call<User> call, Throwable t) {
                registerResponse.postValue(null);
            }
        });

        return registerResponse;
    }

    public LiveData<LoginResponse> login(String username, String password) {
        LoginRequest loginRequest = new LoginRequest(username, password);
        MutableLiveData<LoginResponse> loginResponse = new MutableLiveData<>();
        userApi.login(loginRequest).enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    loginResponse.postValue(response.body());
                    new Thread(() -> userDao.insert(response.body().getUser())).start();
                } else {
                    try {
                        loginResponse.postValue(new Gson().fromJson(response.errorBody().string(), LoginResponse.class));
                    } catch (Exception e) {
                        loginResponse.postValue(null);
                    }
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                loginResponse.postValue(null);
            }
        });

        return loginResponse;
    }

    public void updateUser(String userId, String displayName, String password, Uri newPfp) {
        RequestBody displayNamePart = RequestBody.create(MediaType.parse("text/plain"), displayName);
        RequestBody passwordPart = RequestBody.create(MediaType.parse("text/plain"), password);

        File file = new File(newPfp.getPath());
        MultipartBody.Part pfp = MultipartBody.Part.createFormData("pfp", file.getName(), RequestBody.create(MediaType.parse("image/*"), file));
        String json = "{\"displayName\": \"" + displayName + "\"}";
        userApi.updateUser(userId, json, pfp).enqueue(new Callback<User>() {
            @Override
            public void onResponse(Call<User> call, Response<User> response) {
                if (response.isSuccessful() && response.body() != null) {
                    new Thread(() -> userDao.insert(response.body())).start();
                }
            }

            @Override
            public void onFailure(Call<User> call, Throwable t) {
                // Handle failure
            }
        });
    }

    public void deleteUser(String userId) {
        userApi.deleteUser(userId).enqueue(new Callback<Void>() {
            @Override
            public void onResponse(Call<Void> call, Response<Void> response) {
                if (response.isSuccessful()) {
                    new Thread(() -> userDao.deleteUserById(userId)).start();
                }
            }

            @Override
            public void onFailure(Call<Void> call, Throwable t) {
                // Handle failure
            }
        });
    }
}
