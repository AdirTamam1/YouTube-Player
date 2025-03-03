package com.example.youtube_android;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.youtube_android.Adapters.VideosListAdapter;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.entities.User;
import com.example.youtube_android.entities.Video;
import com.example.youtube_android.viewmodels.AddVideoViewModel;



import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.youtube_android.Adapters.VideosListAdapter;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.entities.User;
import com.example.youtube_android.entities.Video;
import com.example.youtube_android.viewmodels.AddVideoViewModel;

public class addVideo extends AppCompatActivity implements VideosListAdapter.OnItemClickListener {

    private RecyclerView lstVideos;
    private VideosListAdapter adapter;

    private TextView userName;
    private ImageView imageViewProfile;
    private AddVideoViewModel addVideoViewModel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_video);

        lstVideos = findViewById(R.id.recycler_viewUser);

        Session session = Session.getInstance(this);
        User user = session.getCurrentUser();

        if (user == null) {
            // Handle the case where the user is null
            user = new User(); // or redirect to login
            session.setCurrentUser(user); // Save the user
        }

        // Initialize ViewModel
        addVideoViewModel = new ViewModelProvider(this).get(AddVideoViewModel.class);
        addVideoViewModel.setUserId(user.getId());

        initializeAdapter();

        userName = findViewById(R.id.profile_name);
        userName.setText("Welcome Back " + user.getDisplayName());

        imageViewProfile = findViewById(R.id.profile_image);
        String pfp = user.getPfp();
        String pfpUrl = RetrofitClient.BASE_URL + pfp;
        new DownloadImageTask(imageViewProfile, pfpUrl).execute();

        Button btn_home = findViewById(R.id.btn_home);
        btn_home.setOnClickListener(v -> {
            Intent homeIntent = new Intent(this, HomePage.class);
            homeIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(homeIntent);
        });

        Button btnSignOut = findViewById(R.id.btn_sign_out);
        btnSignOut.setOnClickListener(v -> {
            Intent signout = new Intent(this, MainActivity.class);
            signout.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(signout);
            finish();
        });

        Button add = findViewById(R.id.add_video_button);
        add.setOnClickListener(v -> {
            Intent vidAdd = new Intent(this, addNow.class);
            startActivity(vidAdd);
        });
    }

    private void initializeAdapter() {
        int itemLayoutResId = R.layout.video_user_layout;
        adapter = new VideosListAdapter(this, this, itemLayoutResId, true);
        lstVideos.setAdapter(adapter);
        lstVideos.setLayoutManager(new LinearLayoutManager(this));
        addVideoViewModel.getUserVideos().observe(this, videos -> {
            adapter.setVideos(videos);
        });
    }

    @Override
    public void onItemClick(Video video) {
        Session.getInstance(this).setCurrentVideo(video);
        Intent intent = new Intent(this, VideoPage.class);
        startActivity(intent);
    }
}

