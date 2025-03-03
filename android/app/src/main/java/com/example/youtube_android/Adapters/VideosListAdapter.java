package com.example.youtube_android.Adapters;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.MenuInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.PopupMenu;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.lifecycle.LifecycleOwner;
import androidx.recyclerview.widget.RecyclerView;

import com.example.youtube_android.DownloadImageTask;
import com.example.youtube_android.R;
import com.example.youtube_android.Session;
import com.example.youtube_android.api.RetrofitClient;
import com.example.youtube_android.entities.User;
import com.example.youtube_android.entities.Video;
import com.example.youtube_android.viewmodels.UserViewModel;
import com.example.youtube_android.viewmodels.VideoViewModel;

import java.util.List;

public class VideosListAdapter extends RecyclerView.Adapter<VideosListAdapter.VideoViewHolder> {
    private Context context;
    private LayoutInflater mInflater;
    private List<Video> videos;
    private final OnItemClickListener listener;
    private final int itemLayoutResId;
    private final boolean showPopup;
    private final LifecycleOwner lifecycleOwner;
    private final VideoViewModel videoViewModel;

    // Interface for handling item clicks
    public interface OnItemClickListener {
        void onItemClick(Video video);
    }

    public VideosListAdapter(Context context, OnItemClickListener listener, int itemLayoutResId, boolean showPopup) {
        this.context = context;
        this.mInflater = LayoutInflater.from(context);
        this.listener = listener;
        this.itemLayoutResId = itemLayoutResId;
        this.showPopup = showPopup;
        this.videoViewModel = new VideoViewModel();

        if (context instanceof LifecycleOwner) {
            lifecycleOwner = (LifecycleOwner) context;
        } else {
            throw new RuntimeException("Context must implement LifecycleOwner");
        }
    }

    @Override
    @NonNull
    public VideoViewHolder onCreateViewHolder(ViewGroup parent, int viewType) {
        View itemView = mInflater.inflate(itemLayoutResId, parent, false);
        return new VideoViewHolder(itemView);
    }

    @Override
    public void onBindViewHolder(VideoViewHolder holder, int position) {
        if (videos != null && position < videos.size()) {
            Video current = videos.get(position);
            String authorId = current.getAuthorId();

            String thumbnailUrl = RetrofitClient.BASE_URL + current.getThumbnail();
            new DownloadImageTask(holder.thumbnail, thumbnailUrl).execute();
            holder.title.setText(current.getTitle());
            holder.views.setText(context.getString(R.string.video_views, current.getViewsCompact()));
            holder.uploadDate.setText(context.getString(R.string.video_date, current.getRelativeUploadDate()));

            if (showPopup) {
                holder.editButton.setVisibility(View.VISIBLE);
                holder.editButton.setOnClickListener(v -> showPopupMenu(v, current, holder.getAdapterPosition()));
            } else {
                holder.editButton.setVisibility(View.GONE);
            }

            UserViewModel userViewModel = new UserViewModel();
            userViewModel.getUser(authorId).observe(lifecycleOwner, user -> {
                if (user != null) {
                    holder.displayName.setText(context.getString(R.string.video_author, user.getDisplayName()));
                    String url = RetrofitClient.BASE_URL + user.getPfp();
                    new DownloadImageTask(holder.ProfilePic, url).execute();
                } else {
                    holder.displayName.setText("Unknown User");
                }
            });

            holder.thumbnail.setOnClickListener(v -> {
                listener.onItemClick(current);
                current.setViews(current.getViews() + 1);
                holder.views.setText(context.getString(R.string.video_views, current.getViewsCompact()));
            });
        }
    }

    @Override
    public int getItemCount() {
        return videos != null ? videos.size() : 0;
    }

    // Method to update the videos list
    public void setVideos(List<Video> newVideos) {
        this.videos = newVideos;
        Log.d("VideosListAdapter", "Videos set: " + videos.size());
        notifyDataSetChanged();
    }

    class VideoViewHolder extends RecyclerView.ViewHolder {
        private ImageView thumbnail;
        private ImageView ProfilePic;
        private TextView title;
        private TextView displayName;
        private TextView views;
        private TextView uploadDate;
        private ImageButton editButton;

        private VideoViewHolder(View itemView) {
            super(itemView);
            thumbnail = itemView.findViewById(R.id.pic_thumbnail);
            ProfilePic = itemView.findViewById(R.id.user_profile_img);
            title = itemView.findViewById(R.id.feed_post_title);
            displayName = itemView.findViewById(R.id.user_nickname);
            views = itemView.findViewById(R.id.views);
            uploadDate = itemView.findViewById(R.id.vid_date);
            editButton = itemView.findViewById(R.id.btn_edit);
        }
    }

    private void showPopupMenu(View view, Video video, int position) {
        PopupMenu popupMenu = new PopupMenu(context, view);
        MenuInflater inflater = popupMenu.getMenuInflater();
        inflater.inflate(R.menu.popup_menu, popupMenu.getMenu());

        popupMenu.setOnMenuItemClickListener(item -> {
            if (item.getItemId() == R.id.action_delete) {
                deleteVideo(position);
                return true;
            } else if (item.getItemId() == R.id.action_edit_title) {
                editVideoTitle(video, position);
                return true;
            } else {
                return false;
            }
        });
        popupMenu.show();
    }

    private void deleteVideo(int position) {
        Session session = Session.getInstance(context);
        videoViewModel.deleteVideo(session.getCurrentUser().getId(), session.getToken(), videos.get(position).getId()).observe(lifecycleOwner, response -> {
            if (response == null) {
                Log.e("VideosListAdapter", "Failed to delete video");
                return;
            }
            videos.remove(position);
            notifyItemRemoved(position);
        });
    }

    private void editVideoTitle(Video video, int position) {
        // Create an AlertDialog with an EditText to edit the video title
        AlertDialog.Builder builder = new AlertDialog.Builder(context);
        builder.setTitle("Edit Title");

        // Set up the input
        final EditText input = new EditText(context);
        input.setText(video.getTitle()); // Prepopulate with the current title
        builder.setView(input);

        // Set up the buttons
        builder.setPositiveButton("OK", (dialog, which) -> {
            String newTitle = input.getText().toString();
            Session session = Session.getInstance(context);
            videoViewModel.updateVideo(session.getCurrentUser().getId(), session.getToken(), video.getId(), newTitle, video.getDescription()).observe(lifecycleOwner, response -> {
                if (response == null) {
                    Log.e("VideosListAdapter", "Failed to update video title");
                    return;
                } else if (response.getVideo() == null) {
                    Log.e("VideosListAdapter", "Failed to update video title: " + response.getMessage());
                    return;
                }
                Video updatedVideo = response.getVideo();
                videos.set(position, updatedVideo);
                notifyItemChanged(position);
            });
        });
        builder.setNegativeButton("Cancel", (dialog, which) -> dialog.cancel());

        builder.show();
    }
}
