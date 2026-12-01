// MainActivity.java

package com.example.youtube_android;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.lifecycle.ViewModelProvider;

import com.example.youtube_android.database.AppDatabase;
import com.example.youtube_android.viewmodels.LoginViewModel;

public class MainActivity extends AppCompatActivity {

    private TextView UserNameLogin;

    private TextView passwordLogin;

    private LoginViewModel loginViewModel;;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        // Initialize the database
        AppDatabase db = AppDatabase.getDatabase(this);
        Session session = Session.getInstance(this);
        session.initialLoad();

        loginViewModel = new ViewModelProvider(this).get(LoginViewModel.class);

        Button btnRegister = findViewById(R.id.btnRegister);
        btnRegister.setOnClickListener(v -> {
            Intent join = new Intent(this, RegisterPage.class);
            startActivity(join);

        });

        Button btnLogin = findViewById(R.id.btnLogin);
        btnLogin.setOnClickListener(v -> {

            UserNameLogin = findViewById(R.id.UserNameLogin);
            passwordLogin = findViewById(R.id.PasswordLogin);

            // Android soft keyboards often append a trailing space after
            // autocomplete, which would never match the stored username.
            String username = UserNameLogin.getText().toString().trim();
            String password = passwordLogin.getText().toString();
            performLogin(username, password);

        });

        Log.i("MainActivity", "onCreate");

    }



    private void performLogin(String username, String password) {
        loginViewModel.login(username, password);
        loginViewModel.getLoginResponse().observe(this, loginResponse -> {
            if (loginResponse == null) {
                UserNameLogin.setError("An error occurred");
                return;
            }

            String error = loginResponse.getMessage();
            if (error != null) {
                UserNameLogin.setError(error);
                return;
            }

            Session.getInstance(getApplicationContext()).setToken(loginResponse.getToken());
            Session.getInstance(getApplicationContext()).setCurrentUser(loginResponse.getUser());

            Intent signed = new Intent(this, HomePage.class);
            startActivity(signed);
        });
    }


    @Override
    protected void onStart() {
        super.onStart();

        Log.i("MainActivity", "onStart");
    }

    @Override

        protected void onResume() {
            super.onResume();
            Log.i("Register","onResume");
        }


    protected void onPause() {
        super.onPause();
        Log.i("MainActivity", "onPause");
    }

    @Override
    protected void onStop() {
        super.onStop();
        Log.i("MainActivity", "onStop");
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.i("MainActivity", "onDestroy");
    }

    @Override
    protected void onRestart() {
        super.onRestart();

        Log.i("MainActivity", "onRestart");
    }


}
