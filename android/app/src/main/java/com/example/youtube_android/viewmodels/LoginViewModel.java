package com.example.youtube_android.viewmodels;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.ViewModel;

import com.example.youtube_android.api.responses.LoginResponse;
import com.example.youtube_android.repositories.UserRepository;

public class LoginViewModel extends ViewModel {
    private final UserRepository userRepository;
    private LiveData<LoginResponse> loginResponse;

    public LoginViewModel() {
        userRepository = new UserRepository();
    }

    public LiveData<LoginResponse> getLoginResponse() {
        return loginResponse;
    }

    public void login(String username, String password) {
        loginResponse = userRepository.login(username, password);
    }
}
