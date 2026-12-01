import { createContext, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import CreateVideoPage from "./CreateVideoPage/CreateVideoPage";
import HomePage from "./HomePage/HomePage";
import LoginPage from "./LoginPage/LoginPage";
import RegisterPage from "./RegisterPage/RegisterPage";
import users from "./users.json";
import {
  readSession,
  writeSession,
  SESSION_EXPIRED_EVENT,
} from "./Utils/session";

export const ThemeContext = createContext("system");
export const CurrentUserContext = createContext(null);

function App() {
  const [theme, setTheme] = useState("system");
  // Restored from localStorage on first render, so a refresh keeps the user
  // logged in instead of silently dropping the session.
  const [currentUser, setCurrentUser] = useState(readSession);
  const [videos, setVideos] = useState([]);

  const usersRef = useRef(users);

  // Persist (or clear) the session whenever it changes.
  useEffect(() => {
    writeSession(currentUser);
  }, [currentUser]);

  // The axios interceptor fires this when the server rejects our token, which
  // happens once the 7-day expiry passes.
  useEffect(() => {
    const onSessionExpired = () => setCurrentUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  return (
    <div
      className="App bg-body"
      data-bs-theme={
        theme === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : theme
      }
    >
      <div className="container-fluid vh-100">
        <div className="row h-100">
          <ThemeContext.Provider value={{ theme, setTheme }}>
            <CurrentUserContext.Provider
              value={{ currentUser, setCurrentUser }}
            >
                <BrowserRouter>
                  <Routes>
                    <Route
                      path="/*"
                      element={<HomePage users={usersRef} />}
                    ></Route>
                    <Route
                      path="/register"
                      element={<RegisterPage users={usersRef} />}
                    ></Route>
                    <Route
                      path="/login"
                      element={<LoginPage users={usersRef} />}
                    ></Route>
                    <Route
                      path="/create"
                      element={<CreateVideoPage videos={videos} setVideos={setVideos} />}
                    ></Route>
                    {/* Add other top-level routes here */}
                  </Routes>
                </BrowserRouter>
            </CurrentUserContext.Provider>
          </ThemeContext.Provider>
        </div>
      </div>
    </div>
  );
}

export default App;
