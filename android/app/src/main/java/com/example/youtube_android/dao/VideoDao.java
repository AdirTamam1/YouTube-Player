package com.example.youtube_android.dao;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import com.example.youtube_android.entities.Video;
import java.util.List;

@Dao
public interface VideoDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insert(Video video);

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertAll(List<Video> videos);

    @Query("SELECT * FROM Video")
    List<Video> getAllVideos();

    @Query("SELECT * FROM Video WHERE id = :id")
    Video getVideoById(String id);

    @Query("DELETE FROM Video WHERE id = :id")
    void deleteVideoById(String id);
}