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
import com.example.youtube_android.entities.Comment;
import com.example.youtube_android.viewmodels.CommentViewModel;
import com.example.youtube_android.viewmodels.UserViewModel;

import java.util.ArrayList;
import java.util.List;

public class CommentListAdapter extends RecyclerView.Adapter<CommentListAdapter.CommentViewHolder> {
    private List<Comment> commentList;
    private Context context;

    private int itemLayoutResId;

    private final CommentViewModel commentViewModel;

    private LifecycleOwner lifecycleOwner;

    private Session session;

    private String videoId;

    public CommentListAdapter(Context context, int itemLayoutResId, LifecycleOwner lifecycleOwner, String userId, Session session, String videoId) {
        this.context = context;
        this.commentList = new ArrayList<>();
        this.itemLayoutResId = itemLayoutResId;
        this.commentViewModel = new CommentViewModel();
        this.commentViewModel.init(userId, videoId);
        this.lifecycleOwner = lifecycleOwner;
        this.session = session;
        this.videoId = videoId;
    }


    private void deleteComment(int position) {
        Session session = Session.getInstance(context);
        commentViewModel.removeComment(session.getCurrentUser().getId(),
                commentList.get(position).getVideoId(),
                commentList.get(position).getId(),
                session.getToken()).observe(lifecycleOwner, commentResponse -> {
            if (commentResponse == null) {
                Log.e("CommentListAdapter", "Failed to delete comment");
                return;
            }
            commentList.remove(position);
            notifyItemRemoved(position);
        });
    }


    private void editComment(int position) {
        // Create an AlertDialog with an EditText to edit the video title
        AlertDialog.Builder builder = new AlertDialog.Builder(context);
        builder.setTitle("Edit Title");

        // Set up the input
        final EditText input = new EditText(context);
        input.setText(commentList.get(position).getText()); // Prepopulate with the current title
        builder.setView(input);

        // Set up the buttons
        builder.setPositiveButton("OK", (dialog, which) -> {
            String newTitle = input.getText().toString();
            commentViewModel.editComment(session.getCurrentUser().getId(), session.getVideoIdS(), commentList.get(position).getId(), session.getToken(), newTitle);
            commentList.get(position).setText(newTitle);
            notifyItemChanged(position);
        });
        builder.setNegativeButton("Cancel", (dialog, which) -> dialog.cancel());

        builder.show();
    }


    public void setCommentList(List<Comment> commentList) {
        this.commentList = commentList != null ? commentList : new ArrayList<>(); // Handle null case
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public CommentViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.comment_layout, parent, false);
        return new CommentViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull CommentViewHolder holder, int position) {
        Comment comment = commentList.get(position);
        holder.commentText.setText(comment.getText());

        UserViewModel userViewModel = new UserViewModel();
        userViewModel.getUser(comment.getAuthorId()).observe(lifecycleOwner, userResponse -> {
            if (userResponse == null) {
                Log.e("CommentListAdapter", "Failed to get user");
                return;
            }
            if (userResponse.getPfp() == null) {
                Log.e("CommentListAdapter", "Profile picture is null");
                return;
            }

            new DownloadImageTask(holder.profilePicture, RetrofitClient.BASE_URL + userResponse.getPfp()).execute();
        });

        holder.btnEdit.setOnClickListener(v -> showPopupMenu(v, holder));
    }

    private void showPopupMenu(View view, CommentViewHolder holder) {
        PopupMenu popupMenu = new PopupMenu(context, view);
        MenuInflater inflater = popupMenu.getMenuInflater();
        inflater.inflate(R.menu.popup_menu, popupMenu.getMenu());

        popupMenu.setOnMenuItemClickListener(item -> {
            if (item.getItemId() == R.id.action_delete) {
                deleteComment(holder.getAdapterPosition());
                return true;
            } else if (item.getItemId() == R.id.action_edit_title) {
                editComment(holder.getAdapterPosition());
                return true;
            } else {
                return false;
            }
        });
        popupMenu.show();
    }

    public void addComment(Comment comment) {
        commentList.add(comment);
        notifyItemInserted(commentList.size() - 1);
    }

    @Override
    public int getItemCount() {
        return commentList.size();
    }


    public static class CommentViewHolder extends RecyclerView.ViewHolder {
        ImageView profilePicture;
        TextView commentText;
        ImageButton btnEdit;

        public CommentViewHolder(@NonNull View itemView) {
            super(itemView);
            profilePicture = itemView.findViewById(R.id.profilePicture);
            commentText = itemView.findViewById(R.id.text_comment);
            btnEdit = itemView.findViewById(R.id.btn_edit_comment);
        }
    }
}
