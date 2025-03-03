package com.example.youtube_android.dao;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import com.example.youtube_android.entities.Comment;
import java.util.List;

@Dao
public interface CommentDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insert(Comment comment);

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertAll(List<Comment> comments);

    @Query("SELECT * FROM Comment WHERE videoId = :videoId")
    List<Comment> getCommentsByVideoId(String videoId);

    @Query("SELECT * FROM Comment WHERE id = :commentId")
    Comment getCommentById(String commentId);

    @Query("DELETE FROM Comment WHERE id = :commentId")
    void deleteCommentById(String commentId);
}
