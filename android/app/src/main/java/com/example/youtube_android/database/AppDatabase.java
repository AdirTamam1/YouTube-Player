package com.example.youtube_android.database;

import android.content.Context;
import androidx.room.Database;
import androidx.room.Room;
import androidx.room.RoomDatabase;
import androidx.room.TypeConverters;

import com.example.youtube_android.entities.Converters;
import com.example.youtube_android.entities.User;
import com.example.youtube_android.entities.Video;
import com.example.youtube_android.entities.Comment;
import com.example.youtube_android.dao.UserDao;
import com.example.youtube_android.dao.VideoDao;
import com.example.youtube_android.dao.CommentDao;

@Database(entities = {User.class, Video.class, Comment.class}, version = 3)
@TypeConverters({Converters.class})
public abstract class AppDatabase extends RoomDatabase {
    public abstract UserDao userDao();
    public abstract VideoDao videoDao();
    public abstract CommentDao commentDao();

    private static volatile AppDatabase INSTANCE;

    public static AppDatabase getDatabase(final Context context) {
        if (INSTANCE == null) {
            // Cannot create when context is null
            if (context == null) {
                throw new IllegalStateException("Context is null");
            }
            synchronized (AppDatabase.class) {
                if (INSTANCE == null) {
                    INSTANCE = Room.databaseBuilder(context.getApplicationContext(),
                                    AppDatabase.class, "youtube_android_database")
                            .fallbackToDestructiveMigration()
                            .build();
                }
            }
        }
        return INSTANCE;
    }
}