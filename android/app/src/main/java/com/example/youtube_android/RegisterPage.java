package com.example.youtube_android;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;
import android.Manifest;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.api.UserApi;
import com.example.youtube_android.viewmodels.UserViewModel;

import java.io.File;

public class RegisterPage extends AppCompatActivity {
    private static final int PICK_IMAGE_REQUEST = 1;
    private static final int REQUEST_CODE_PERMISSIONS = 1001;

    private ImageView imageViewProfile;
    private Button buttonUpload;

    private EditText usernameRegister;
    private EditText passwordRegister;
    private EditText repasswordRegister;
    private EditText displayNameRegister;

    private Uri selectedImageUri;
    private UserApi userService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_register);

        imageViewProfile = findViewById(R.id.imageViewProfile);
        buttonUpload = findViewById(R.id.buttonUpload);
        Button btnSignUp = findViewById(R.id.btnSignUp);

        buttonUpload.setOnClickListener(v -> openImagePicker());

        usernameRegister = findViewById(R.id.UserNameRegister);
        passwordRegister = findViewById(R.id.PasswordRegister);
        repasswordRegister = findViewById(R.id.RePasswordRegister);
        displayNameRegister = findViewById(R.id.DisplayNameRegister);

        Log.i("Register", "onCreate");

        // Initialize Retrofit and UserService
        userService = RetrofitClient.getInstance().create(UserApi.class);

        btnSignUp.setOnClickListener(v -> {
            String username = usernameRegister.getText().toString();
            String password = passwordRegister.getText().toString();
            String repassword = repasswordRegister.getText().toString();
            String displayName = displayNameRegister.getText().toString();

            String usernameError = validateUsername(username);
            String passwordError = validatePassword(password);
            String displayNameError = validateDisplayName(displayName);

            if (usernameError != null) {
                usernameRegister.setError(usernameError);
            } else if (passwordError != null) {
                passwordRegister.setError(passwordError);
            } else if (displayNameError != null) {
                displayNameRegister.setError(displayNameError);
            } else if (!password.equals(repassword)) {
                repasswordRegister.setError("The passwords do not match");
            } else {
                addUser(username, password, displayName);
            }
        });
    }

    private void addUser(String username, String password, String displayName) {
        UserViewModel userViewModel = new UserViewModel();

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, REQUEST_CODE_PERMISSIONS);
        }

        String filePath = FileUtils.getPath(this, selectedImageUri);
        File selectedImageFile = filePath != null ? new File(filePath) : null;
        userViewModel.register(username, password, displayName, selectedImageFile);
        userViewModel.getRegisterResponse().observe(this, registerResponse -> {
            if (registerResponse == null) {
                Toast.makeText(RegisterPage.this, "An error occurred", Toast.LENGTH_SHORT).show();
                return;
            }

            String error = registerResponse.getMessage();
            if (error != null) {
                Toast.makeText(RegisterPage.this, error, Toast.LENGTH_SHORT).show();
                return;
            }

            Toast.makeText(RegisterPage.this, "User Added Successfully", Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(RegisterPage.this, MainActivity.class);
            startActivity(intent);
        });
    }

    private String validateUsername(String username) {
        if (username.isEmpty()) {
            return "Username is required";
        } else if (username.length() < 3) {
            return "Username must be at least 3 characters";
        } else if (username.length() > 20) {
            return "Username must be at most 20 characters";
        } else if (!username.matches("^[a-zA-Z0-9]{3,20}$")) {
            return "Username must contain only letters and numbers";
        } else {
            return null;
        }
    }

    private String validatePassword(String password) {
        if (password.isEmpty()) {
            return "Password is required";
        } else if (password.length() < 8) {
            return "Password must be at least 8 characters";
        } else if (password.length() > 50) {
            return "Password must be at most 50 characters";
        } else if (!password.matches(".*[A-Z].*")) {
            return "Password must contain at least one uppercase letter";
        } else if (!password.matches(".*[a-z].*")) {
            return "Password must contain at least one lowercase letter";
        } else if (!password.matches(".*\\d.*")) {
            return "Password must contain at least one digit";
        } else if (!password.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,50}$")) {
            return "Password must contain at least one uppercase letter, one lowercase letter, and one digit";
        } else {
            return null;
        }
    }

    private String validateDisplayName(String displayName) {
        if (displayName.isEmpty()) {
            return "Display Name is required";
        } else if (displayName.length() < 3) {
            return "Display Name must be at least 3 characters";
        } else if (displayName.length() > 30) {
            return "Display Name must be at most 30 characters";
        } else if (!displayName.matches("^[a-zA-Z0-9_.%#$*()&]{3,30}$")) {
            return "Display name must only contain simple characters";
        } else {
            return null;
        }
    }

    private void openImagePicker() {
        Intent intent = new Intent();
        intent.setType("image/*");
        intent.setAction(Intent.ACTION_GET_CONTENT);
        startActivityForResult(Intent.createChooser(intent, "Select Picture"), PICK_IMAGE_REQUEST);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == PICK_IMAGE_REQUEST && resultCode == RESULT_OK && data != null) {
            selectedImageUri = data.getData();
            imageViewProfile.setImageURI(selectedImageUri);
        }
    }

    @Override
    protected void onStart() {
        super.onStart();
        Log.i("Register", "onStart");
    }

    @Override
    protected void onResume() {
        super.onResume();
        Log.i("Register", "onResume");
    }

    @Override
    protected void onPause() {
        super.onPause();
        Log.i("Register", "onPause");
    }

    @Override
    protected void onStop() {
        super.onStop();
        Log.i("Register", "onStop");
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.i("Register", "onDestroy");
    }

    @Override
    protected void onRestart() {
        super.onRestart();
        Log.i("Register", "onRestart");
    }
}
