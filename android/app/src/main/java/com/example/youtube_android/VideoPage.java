package com.example.youtube_android;

import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.view.MotionEvent;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.MediaController;
import android.widget.TextView;
import android.widget.VideoView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import com.example.youtube_android.Adapters.CommentListAdapter;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.entities.Video;
import com.example.youtube_android.viewmodels.CommentViewModel;
import com.example.youtube_android.viewmodels.UserViewModel;
import com.example.youtube_android.viewmodels.VideoViewModel;

public class VideoPage extends AppCompatActivity {
    private SwipeRefreshLayout swipeRefreshLayout;

    private String videoId;

    private String userId;

    private String token;

    private RecyclerView lstComments;
    private VideoView videoView;
    private LinearLayout controlLayout;
    private ImageButton playPauseButton;
    private TextView videoTimer;
    private Handler handler = new Handler();
    private Runnable updateTimer;

    private TextView videoTitle;
    private TextView videoInfo;
    private TextView description;
    private ImageView profile;
    private TextView textLikes;
    private boolean clicked = false;

    private CommentListAdapter adapter;
    private VideoViewModel videoViewModel;
    private CommentViewModel commentViewModel;

    private Session session;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_video_page);

        Video currentVideo = Session.getInstance(this).getCurrentVideo();
        videoTitle = findViewById(R.id.videoTitle);
        videoInfo = findViewById(R.id.videoInfo);
        videoView = findViewById(R.id.videoView);
        controlLayout = findViewById(R.id.controlLayout);
        playPauseButton = findViewById(R.id.playPauseButton);
        videoTimer = findViewById(R.id.videoTimer);
        description = findViewById(R.id.Description_vid);
        profile = findViewById(R.id.profileImage);
        textLikes = findViewById(R.id.likes);

        lstComments = findViewById(R.id.recycler_comments);
         session = Session.getInstance(this);

        videoId = currentVideo.getId();
        session.setVideoIdS(videoId);

        initializeAdapter();

        userId = session.getCurrentUser().getId();
        token = session.getToken();

        videoViewModel = new ViewModelProvider(this).get(VideoViewModel.class);
        videoViewModel.viewVideo(userId, videoId, token).observe(this, videoResponse -> {});

        commentViewModel = new ViewModelProvider(this).get(CommentViewModel.class);
        commentViewModel.init(userId, videoId);
        commentViewModel.refresh();
        commentViewModel.get().observe(this, comments -> {
            if (comments != null) {
                adapter.setCommentList(comments);
            }
        });

        swipeRefreshLayout = findViewById(R.id.swipe_refresh_layout);
        swipeRefreshLayout.setOnRefreshListener(() -> {
            commentViewModel.refresh();
            swipeRefreshLayout.setRefreshing(false);
        });

        String videoPath = currentVideo.getVideo();
        videoTitle.setText(currentVideo.getTitle());
        description.setText(currentVideo.getDescription());
        String authorId = currentVideo.getAuthorId();
        UserViewModel userViewModel = new ViewModelProvider(this).get(UserViewModel.class);
        userViewModel.getUser(authorId).observe(this, user -> {
            String profileImg = user.getPfp();
            String url = RetrofitClient.BASE_URL + profileImg;
            new DownloadImageTask(profile, url).execute();
            String info = user.getDisplayName() + " • " + currentVideo.getViewsCompact() + "  • " + currentVideo.getRelativeUploadDate();
            videoInfo.setText(info);
        });

        int likes = currentVideo.getLikes();
        textLikes.setText(formatLikesCount(likes) + " likes");

        MediaController mediaController = new MediaController(this);
        videoView.setMediaController(mediaController);
        mediaController.setAnchorView(videoView);
        Uri uri = Uri.parse(RetrofitClient.BASE_URL + videoPath);
        videoView.setVideoURI(uri);

        videoView.setOnPreparedListener(mp -> {
            updateTimer = new Runnable() {
                @Override
                public void run() {
                    int currentPos = videoView.getCurrentPosition();
                    int duration = videoView.getDuration();
                    videoTimer.setText(String.format("%02d:%02d / %02d:%02d",
                            (currentPos / 1000) / 60, (currentPos / 1000) % 60,
                            (duration / 1000) / 60, (duration / 1000) % 60));
                    handler.postDelayed(this, 500);
                }
            };
            handler.post(updateTimer);
        });

        videoView.start();

        ImageButton btnLike = findViewById(R.id.likeButton);
        btnLike.setOnClickListener(v -> {
            if (clicked) {
                currentVideo.setLikes(currentVideo.getLikes() - 1);
                btnLike.setImageResource(R.drawable.like_grey);
                textLikes.setText(formatLikesCount(currentVideo.getLikes()) + " likes");
                clicked = false;
            } else {
                currentVideo.setLikes(currentVideo.getLikes() + 1);
                btnLike.setImageResource(R.drawable.like_blue);
                textLikes.setText(formatLikesCount(currentVideo.getLikes()) + " likes");
                clicked = true;
            }
        });

        ImageButton btnComment = findViewById(R.id.commentButton);
        btnComment.setOnClickListener(v -> showAddCommentDialog());

        playPauseButton.setOnClickListener(v -> {
            if (videoView.isPlaying()) {
                videoView.pause();
                playPauseButton.setImageResource(android.R.drawable.ic_media_play);
            } else {
                videoView.start();
                playPauseButton.setImageResource(android.R.drawable.ic_media_pause);
            }
        });

        Button btnHome = findViewById(R.id.btn_home);
        btnHome.setOnClickListener(v -> {
            Intent homeIntent = new Intent(this, HomePage.class);
            homeIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(homeIntent);
        });

        Button btnYou = findViewById(R.id.btn_you);
        btnYou.setOnClickListener(v -> {
            Intent youIntent = new Intent(this, addVideo.class);
            startActivity(youIntent);
        });

        videoView.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                if (controlLayout.getVisibility() == View.VISIBLE) {
                    controlLayout.setVisibility(View.GONE);
                } else {
                    controlLayout.setVisibility(View.VISIBLE);
                }
                return true;
            }
            return false;
        });
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        handler.removeCallbacks(updateTimer);
    }

    private void showAddCommentDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        final EditText input = new EditText(this);

        builder.setView(input);
        builder.setTitle("Add Comment");
        builder.setPositiveButton("OK", (dialog, which) -> {
            String commentText = input.getText().toString().trim();
            if (!commentText.isEmpty()) {
                addComment(commentText);
            }
        });
        builder.setNegativeButton("Cancel", (dialog, which) -> dialog.dismiss());

        AlertDialog dialog = builder.create();
        dialog.show();
    }

    private void addComment(String commentText) {

         commentViewModel.addComment(userId, videoId, token, commentText).observe(this, commentResponse -> {
             if (commentResponse == null) {
                 return;
             }
             if (commentResponse.getComment() != null) {
                 adapter.addComment(commentResponse.getComment());
                 adapter.notifyDataSetChanged();
             }

         });
    }

    private void initializeAdapter() {
        int itemLayoutResId = R.layout.comment_layout;
        adapter = new CommentListAdapter(this,itemLayoutResId,this,userId,session,videoId);
        lstComments.setAdapter(adapter);
        lstComments.setLayoutManager(new LinearLayoutManager(this));
    }


    public String formatLikesCount(int count) {
        if (count < 1000) {
            return String.valueOf(count);
        } else if (count < 1000000) {
            return String.format("%.1fk", count / 1000.0);
        } else if (count < 1000000000) {
            return String.format("%.1fm", count / 1000000.0);
        } else {
            return String.format("%.1fb", count / 1000000000.0);
        }
    }
}
