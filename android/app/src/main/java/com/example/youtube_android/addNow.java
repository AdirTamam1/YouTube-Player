package com.example.youtube_android;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.lifecycle.ViewModelProvider;

import com.example.youtube_android.entities.User;
import com.example.youtube_android.viewmodels.AddNowViewModel;

public class addNow extends AppCompatActivity {

    private static final int PICK_VIDEO_REQUEST = 1;
    private static final int PICK_IMAGE_REQUEST = 2;
    private static final int REQUEST_CODE_PERMISSIONS = 1001;

    private Uri videoUri;
    private Uri imageUri;
    private ImageView imgThumbnail;

    private EditText Title;
    private EditText Description;

    private TextView PersonalText;

    private Session session;
    private User currentUser;

    private String VidTitle;
    private String VidDescription;

    private AddNowViewModel addNowViewModel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_now);

        Title = findViewById(R.id.et_video_title);
        Description = findViewById(R.id.et_video_description);
        imgThumbnail = findViewById(R.id.img_thumbnail);

        session = Session.getInstance(this);
        currentUser = session.getCurrentUser();

        addNowViewModel = new ViewModelProvider(this).get(AddNowViewModel.class);

        PersonalText = findViewById(R.id.tv_select_video);

        Button btnAddVideo = findViewById(R.id.btn_add_video);
        btnAddVideo.setOnClickListener(v -> addVideoToDatabase());

        Button btnLoadVideo = findViewById(R.id.btn_load_video);
        btnLoadVideo.setOnClickListener(v -> selectVideo());

        Button btnLoadThumbnail = findViewById(R.id.btn_load_thumbnail);
        btnLoadThumbnail.setOnClickListener(v -> selectImage());

        Button btn_home = findViewById(R.id.btn_home);
        btn_home.setOnClickListener(v -> {
            Intent homeIntent = new Intent(this, HomePage.class);
            homeIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(homeIntent);
        });

        Button btnYou = findViewById(R.id.btn_you);
        btnYou.setOnClickListener(v -> {
            Intent youIntent = new Intent(this, addVideo.class);
            startActivity(youIntent);
        });
    }

    private void selectVideo() {
        Intent intent = new Intent();
        intent.setType("video/*");
        intent.setAction(Intent.ACTION_GET_CONTENT);
        startActivityForResult(Intent.createChooser(intent, "Select Video"), PICK_VIDEO_REQUEST);
    }

    private void selectImage() {
        Intent intent = new Intent();
        intent.setType("image/*");
        intent.setAction(Intent.ACTION_GET_CONTENT);
        startActivityForResult(Intent.createChooser(intent, "Select Picture"), PICK_IMAGE_REQUEST);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode == RESULT_OK && data != null && data.getData() != null) {
            if (requestCode == PICK_VIDEO_REQUEST) {
                videoUri = data.getData();
                Toast.makeText(this, "Video selected", Toast.LENGTH_SHORT).show();
            } else if (requestCode == PICK_IMAGE_REQUEST) {
                imageUri = data.getData();
                imgThumbnail.setImageURI(imageUri);
                imgThumbnail.setVisibility(View.VISIBLE);
            }
        }
    }

    private void addVideoToDatabase() {
        VidTitle = Title.getText().toString();
        VidDescription = Description.getText().toString();
        if (videoUri != null && imageUri != null && !VidTitle.isEmpty()) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, REQUEST_CODE_PERMISSIONS);
            }

            String selectedImagePath = FileUtils.getPath(this, imageUri);
            String selectedvideoPath = FileUtils.getPath(this, videoUri);
            String token = session.getToken();
            String userId = currentUser.getId();

            addNowViewModel.uploadVideo(userId, token, VidTitle, VidDescription, selectedvideoPath, selectedImagePath);


        } else {
            Toast.makeText(this, "Make sure you selected video, thumbnail, and a title", Toast.LENGTH_SHORT).show();
        }

        addNowViewModel.getVideoResponse().observe(this, videoResponse -> {
            if (videoResponse != null && videoResponse.getVideo() != null) {
                Toast.makeText(this, "Video Added Successfully", Toast.LENGTH_SHORT).show();
                Intent youPage = new Intent(this, addVideo.class);
                startActivity(youPage);
            } else {
                Toast.makeText(this, "Failed to add video", Toast.LENGTH_SHORT).show();
            }
        });
    }
}
