package com.example.youtube_android.viewmodels;

import android.net.Uri;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.ViewModel;

import com.example.youtube_android.api.responses.RegisterResponse;
import com.example.youtube_android.entities.User;
import com.example.youtube_android.repositories.UserRepository;

import java.io.File;

public class UserViewModel extends ViewModel {
    private final UserRepository userRepository;
    private LiveData<User> user;
    private LiveData<RegisterResponse> registerResponse;

    public UserViewModel() {
        this.userRepository = new UserRepository();
    }

    public LiveData<User> getUser(String userId) {
        user = userRepository.getUser(userId);
        return user;
    }

    public LiveData<RegisterResponse> getRegisterResponse() {
        return registerResponse;
    }

    public void register(String username, String password, String displayName, File pfpFile) {
        registerResponse = userRepository.register(username, password, displayName, pfpFile);
    }

    public void updateUser(String userId, String displayName, String password, Uri pfpUri) {
        userRepository.updateUser(userId, displayName, password, pfpUri);
    }

    public void deleteUser(String userId) {
        userRepository.deleteUser(userId);
    }
}
