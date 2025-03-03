package com.example.youtube_android.entities;

import androidx.room.Entity;
import androidx.room.PrimaryKey;
import androidx.annotation.NonNull;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

@Entity
public class Video {
    @PrimaryKey
    @NonNull
    private String id;
    private String authorId;
    private String title;
    private String description;
    private long date;
    private String thumbnail;
    private int views;
    private int likes;
    private String video;
    private List<String> comments;


    private static final long SECOND_MILLIS = 1000;
    private static final long MINUTE_MILLIS = 60 * SECOND_MILLIS;
    private static final long HOUR_MILLIS = 60 * MINUTE_MILLIS;
    private static final long DAY_MILLIS = 24 * HOUR_MILLIS;
    private static final long WEEK_MILLIS = 7 * DAY_MILLIS;
    private static final long MONTH_MILLIS = 30 * DAY_MILLIS;
    private static final long YEAR_MILLIS = 12 * MONTH_MILLIS;
    // Getters and Setters
    @NonNull
    public String getId() {
        return id;
    }

    public void setId(@NonNull String id) {
        this.id = id;
    }

    public String getAuthorId() {
        return authorId;
    }

    public void setAuthorId(String authorId) {
        this.authorId = authorId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public long getDate() {
        return date;
    }

    public void setDate(long date) {
        this.date = date;
    }

    public String getThumbnail() {
        return thumbnail;
    }

    public void setThumbnail(String thumbnail) {
        this.thumbnail = thumbnail;
    }

    public int getViews() {
        return views;
    }

    public void setViews(int views) {
        this.views = views;
    }

    public int getLikes() {
        return likes;
    }

    public void setLikes(int likes) {
        this.likes = likes;
    }

    public String getVideo() {
        return video;
    }

    public void setVideo(String video) {
        this.video = video;
    }

    public List<String> getComments() {
        return comments;
    }

    public void setComments(List<String> comments) {
        this.comments = comments;
    }

    // Method to get compact views
    public String getViewsCompact() {
        NumberFormat nf = NumberFormat.getInstance(Locale.getDefault());
        nf.setMaximumFractionDigits(1);
        if (views >= 1e9) {
            return nf.format(views / 1e9) + "B views";
        } else if (views >= 1e6) {
            return nf.format(views / 1e6) + "M views";
        } else if (views >= 1e3) {
            return nf.format(views / 1e3) + "K views";
        } else {
            return nf.format(views) + " views";
        }
    }

    // Method to get relative upload date
    public String getRelativeUploadDate() {
        long now = System.currentTimeMillis();

        if (date > now || date <= 0) {
            return "soon";
        }

        final long diff = now - date;
        if (diff < MINUTE_MILLIS) {
            return diff / SECOND_MILLIS + " seconds ago";
        } else if (diff < HOUR_MILLIS) {
            int minutes = (int) (diff / MINUTE_MILLIS);
            return minutes < 2 ? "a minute ago" : minutes + " minutes ago";
        } else if (diff < DAY_MILLIS) {
            int hours = (int) (diff / HOUR_MILLIS);
            return hours < 2 ? "an hour ago" : hours + " hours ago";
        } else if (diff < WEEK_MILLIS) {
            int days = (int) (diff / DAY_MILLIS);
            return days < 2 ? "a day ago" : days + " days ago";
        } else if (diff < MONTH_MILLIS) {
            int weeks = (int) (diff / WEEK_MILLIS);
            return weeks < 2 ? "a week ago" : weeks + " weeks ago";
        } else if (diff < YEAR_MILLIS) {
            int months = (int) (diff / MONTH_MILLIS);
            return months < 2 ? "a month ago" : months + " months ago";
        } else {
            int years = (int) (diff / YEAR_MILLIS);
            return years < 2 ? "a year ago" : years + " years ago";
        }
    }
}
