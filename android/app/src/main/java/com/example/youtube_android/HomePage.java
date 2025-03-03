package com.example.youtube_android;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.Switch;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.appcompat.widget.SearchView;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import com.example.youtube_android.Adapters.VideosListAdapter;
import com.example.youtube_android.entities.Video;
import com.example.youtube_android.viewmodels.HomePageViewModel;




public class HomePage extends AppCompatActivity implements VideosListAdapter.OnItemClickListener {

    private RecyclerView lstVideos;
    private VideosListAdapter adapter;
    private SwipeRefreshLayout swipeRefreshLayout;
    private Session session;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Initialize session and apply saved theme preference
        session = Session.getInstance(this);

        setContentView(R.layout.activity_home);

        lstVideos = findViewById(R.id.recycler_view);
        initializeAdapter();
        HomePageViewModel viewModel = new HomePageViewModel();
        viewModel.get().observe(this, videos -> {
            adapter.setVideos(videos);
        });

        swipeRefreshLayout = findViewById(R.id.swiperefresh);
        swipeRefreshLayout.setOnRefreshListener(() -> {
            viewModel.refresh();
            swipeRefreshLayout.setRefreshing(false);
        });

        Button btnYou = findViewById(R.id.button_you);
        btnYou.setOnClickListener(v -> {
            Intent join = new Intent(this, addVideo.class);
            startActivity(join);
        });

        Switch switchButton = findViewById(R.id.switch_button);

        switchButton.setThumbTintList(ContextCompat.getColorStateList(this, R.color.blue));
        switchButton.setTrackTintList(ContextCompat.getColorStateList(this, R.color.grey));

        // Initialize switch state based on saved preference
        boolean isNightMode = session.isNightMode();
        switchButton.setChecked(isNightMode);
        applyTheme(isNightMode);

        switchButton.setOnCheckedChangeListener((buttonView, isChecked) -> {
            try {
                if (isChecked) {
                    Log.i("switch", "on");
                    session.setNightMode(true);
                    applyTheme(true);
                } else {
                    session.setNightMode(false);
                    applyTheme(false);
                    Log.i("switch", "off");
                }
                // Recreate the activity to apply the new theme
                recreate();
            } catch (Exception e) {
                Log.e("HomePage", "Error toggling night mode", e);
            }
        });

        SearchView searchView = findViewById(R.id.search_view);

        searchView.setOnQueryTextListener(new SearchView.OnQueryTextListener() {
            @Override
            public boolean onQueryTextSubmit(String query) {
                // Handle the search action when the user submits the query
                viewModel.setSearchQuery(query);
                return false;
            }

            @Override
            public boolean onQueryTextChange(String newText) {
                viewModel.setSearchQuery(newText);
                return false;
            }
        });
    }

    private void applyTheme(boolean isNightMode) {
        int nightMode;
        if (isNightMode) {
            nightMode = AppCompatDelegate.MODE_NIGHT_YES;
        } else {
            nightMode = AppCompatDelegate.MODE_NIGHT_NO;
        }
        AppCompatDelegate.setDefaultNightMode(nightMode);
    }

    private void initializeAdapter() {
        int itemLayoutResId = R.layout.video_user_layout;
        adapter = new VideosListAdapter(this, this, itemLayoutResId, true);
        lstVideos.setAdapter(adapter);
        lstVideos.setLayoutManager(new LinearLayoutManager(this));
    }

    @Override
    public void onItemClick(Video video) {
        Session.getInstance(this).setCurrentVideo(video);
        Intent intent = new Intent(this, VideoPage.class);
        startActivity(intent);
    }
}
