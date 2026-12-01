package com.example.youtube_android.api;

import androidx.annotation.NonNull;

import java.io.IOException;

import okhttp3.Interceptor;
import okhttp3.OkHttpClient;
import okhttp3.Response;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class RetrofitClient {
    private static Retrofit retrofit;

    // Where the backend lives.
    //
    //   Local emulator : "http://10.0.2.2:3002/"  (10.0.2.2 is the host machine's
    //                    localhost as seen from the Android emulator)
    //   Deployed       : "https://<your-app>.onrender.com/"
    //
    // Retrofit requires the trailing slash.
    public static final String BASE_URL = "http://10.0.2.2:3002/";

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
            OkHttpClient.Builder httpClient = new OkHttpClient.Builder();
            httpClient.addInterceptor(new Interceptor() {
                @NonNull
                @Override
                public Response intercept(@NonNull Chain chain) throws IOException {
                    Response response = chain.proceed(chain.request().newBuilder().build());
                    return response;
                }
            });

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .addConverterFactory(GsonConverterFactory.create())
//                    .client(httpClient.build())
                    .build();
        }
        return retrofit;
    }
}
