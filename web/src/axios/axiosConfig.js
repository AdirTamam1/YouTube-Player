import axios from 'axios';
import { notifySessionExpired } from '../Utils/session';

// In production the React build is served by the same Express server as the
// API, so a relative '/api' is correct on any domain and needs no build-time
// configuration. The previous hardcoded 'http://localhost:3002/api' meant the
// deployed app called the visitor's own machine.
//
// `npm start` (dev server on port 3000) works too: web/package.json sets
// "proxy": "http://localhost:3002", which forwards /api and /files to the
// backend. Set REACT_APP_API_BASE_URL only if you host the frontend and the
// backend on different domains.
const baseURL = process.env.REACT_APP_API_BASE_URL || '/api';

const instance = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
});

// JWTs now expire (7 days by default). Without this, an expired token left the
// app looking logged in while every authenticated request failed.
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      notifySessionExpired();
    }
    return Promise.reject(error);
  }
);

export default instance;
