package com.example.youtube_android.api;

import androidx.annotation.NonNull;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

import okhttp3.Interceptor;
import okhttp3.OkHttpClient;
import okhttp3.Response;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class RetrofitClient {
    private static Retrofit retrofit;

    // Where the backend lives. Retrofit requires the trailing slash.
    //
    // Production (default): the app works on its own, no local server needed.
    // For local development against a server on your own machine, swap in the
    // commented line below - 10.0.2.2 is the Android emulator's route to the
    // host machine's localhost.
    public static final String BASE_URL = "https://youtube-player-p00a.onrender.com/";
    // public static final String BASE_URL = "http://10.0.2.2:3002/";

    // The backend is hosted on a free tier that sleeps after inactivity and
    // can take up to ~50 seconds to wake. OkHttp defaults to 10 seconds, so
    // without these the first request after a quiet period always fails.
    private static final long CONNECT_TIMEOUT_SECONDS = 60;
    private static final long READ_TIMEOUT_SECONDS = 60;
    // Uploads carry video files, so allow longer for the request body.
    private static final long WRITE_TIMEOUT_SECONDS = 120;

    /**
     * Builds an absolute URL for a media path returned by the API.
     *
     * The server returns root-relative paths ("/files/abc123", "/pfps/placeholder.jpg").
     * Concatenating those onto BASE_URL directly produces a double slash
     * ("https://host//files/abc123"), which does not match the server's
     * /files/:id route and silently returns the HTML page instead of the image.
     */
    public static String mediaUrl(String path) {
        if (path == null || path.isEmpty()) {
            return "";
        }
        // Already absolute, nothing to do.
        if (path.startsWith("http://") || path.startsWith("https://")) {
            return path;
        }

        String base = BASE_URL.endsWith("/")
                ? BASE_URL.substring(0, BASE_URL.length() - 1)
                : BASE_URL;

        return path.startsWith("/") ? base + path : base + "/" + path;
    }

    public static Retrofit getInstance() {
        if (retrofit == null) {
            OkHttpClient.Builder httpClient = new OkHttpClient.Builder()
                    .connectTimeout(CONNECT_TIMEOUT_SECONDS, TimeUnit.SECONDS)
                    .readTimeout(READ_TIMEOUT_SECONDS, TimeUnit.SECONDS)
                    .writeTimeout(WRITE_TIMEOUT_SECONDS, TimeUnit.SECONDS)
                    // Retry once if the connection drops, which happens while
                    // the hosted instance is spinning up.
                    .retryOnConnectionFailure(true);

            httpClient.addInterceptor(new Interceptor() {
                @NonNull
                @Override
                public Response intercept(@NonNull Chain chain) throws IOException {
                    return chain.proceed(chain.request().newBuilder().build());
                }
            });

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .addConverterFactory(GsonConverterFactory.create())
                    // Previously commented out, so every request used OkHttp's
                    // 10-second defaults and the timeouts above had no effect.
                    .client(httpClient.build())
                    .build();
        }
        return retrofit;
    }
}
