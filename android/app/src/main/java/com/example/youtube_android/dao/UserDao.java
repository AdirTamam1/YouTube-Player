package com.example.youtube_android.dao;

import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import com.example.youtube_android.entities.User;

@Dao
public interface UserDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insert(User user);

    @Query("SELECT * FROM User WHERE id = :id")
    User getUserById(String id);

    @Query("DELETE FROM User WHERE id = :id")
    void deleteUserById(String id);
}
