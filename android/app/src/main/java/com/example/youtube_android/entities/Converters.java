package com.example.youtube_android.entities;

import androidx.room.TypeConverter;

import com.google.gson.Gson;

import java.util.List;

public class Converters {
    @TypeConverter
    public static String fromList(List<String> list) {
        return list == null ? null : new Gson().toJson(list);
    }

    @TypeConverter
    public static List<String> toList(String list) {
        return list == null ? null : new Gson().fromJson(list, List.class);
    }
}
