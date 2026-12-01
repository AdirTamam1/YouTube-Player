# YouTube Clone 🎥

A full-stack video sharing application: upload and watch videos, comment, manage a
profile, and sign in with JWT authentication. Available as a **React web app** and a
**native Android app**, both backed by one Node.js REST API and MongoDB.

### ▶ [**Try it live**](https://youtube-player-p00a.onrender.com)

**Demo login:** `demo` / `demo1234` — or register your own account and upload a video.

> Hosted on Render's free tier, which sleeps after 15 minutes of inactivity.
> **The first request can take up to 50 seconds to wake the server.** After
> that it's fast. It isn't broken, it's just waking up.

---

## Architecture

```
┌─────────────┐     ┌─────────────┐
│  React web  │     │   Android   │
│ (Bootstrap) │     │   (Java)    │
└──────┬──────┘     └──────┬──────┘
       │   REST + JWT      │
       └─────────┬─────────┘
                 │
        ┌────────▼────────┐
        │  Node / Express │
        │   REST API      │
        └────────┬────────┘
                 │
     ┌───────────▼───────────┐
     │   MongoDB Atlas       │
     │  documents + GridFS   │
     └───────────────────────┘
```

A single Express process serves both the JSON API under `/api` and the compiled
React bundle, so the whole application runs on one origin with no CORS setup in
production and deploys as one service.

### Where the files go

Video, thumbnail and profile-picture binaries are stored **in MongoDB using
GridFS**, not on the server's disk, and are served from `/files/:id`.

That choice is deliberate: hosting platforms either give the process a
read-only filesystem or wipe it on every restart and redeploy, so disk-backed
uploads turn into dead links the day after you deploy. Keeping the bytes in
Atlas means the whole stack needs exactly one external service and one
environment variable, and a reviewer can clone the repo and have a working app
without signing up for object storage.

The file route implements **HTTP range requests** (`206 Partial Content`), which
is what makes seeking in the video player work and what Safari requires before
it will play a video at all. Responses are marked immutable and cached for a
year, since every upload gets a fresh id.

All storage is behind `server/services/fileStore.js`, so moving to S3 or
Cloudinary later means changing one file.

---

## Tech stack

| Layer | Technology |
|---|---|
| Web frontend | React 18, React Router 6, React Bootstrap 5 |
| Mobile | Android (Java), Retrofit, Room, MVVM |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas (Mongoose ODM) |
| File storage | MongoDB GridFS with HTTP range streaming |
| Auth | JWT (`jsonwebtoken`), bcrypt password hashing |
| Recommendations | Optional C++ TCP service (`cpp/`) |

---

## Running it locally

### Prerequisites

- Node.js 18 or newer
- A MongoDB Atlas cluster (the free M0 tier is enough) — or a local `mongod`
- Android Studio, only for the mobile app

### 1. Configure

```bash
cd server
cp .env.example env/.env.local
```

Edit `server/env/.env.local` and set at minimum:

```ini
JWT_SECRET="<a long random string>"
MONGO_CONNECTION_STRING="mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/?retryWrites=true&w=majority"
MONGO_DB_NAME="YouTube"
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`env/` is gitignored, so credentials never reach version control.

> In Atlas, add your IP under **Network Access** first, or the connection will
> time out.

### 2. Verify the configuration

```bash
npm install
npm run check
```

`npm run check` validates the environment, connects to Atlas, and prints the
collections and how much of the 512MB free tier the stored files use. It
diagnoses the three usual failures — wrong password, wrong hostname, IP not on
the access list — rather than printing a driver stack trace.

### 3. Build and start

```bash
npm run build     # builds the React app into server/build
npm run seed      # optional: demo account and sample videos
npm start
```

Open **http://localhost:3002**.

### Frontend development with hot reload

```bash
cd server && npm start      # terminal 1: API on :3002
cd web    && npm start      # terminal 2: React dev server on :3000
```

Use **http://localhost:3000**. The dev server proxies `/api` and `/files` to
the backend, so API calls and video playback both work.

### Android app

1. Open the `android` directory in Android Studio and sync Gradle.
2. It points at the deployed backend by default, so it runs without a local
   server. To develop against your own machine instead, swap `BASE_URL` in
   `android/app/src/main/java/com/example/youtube_android/api/RetrofitClient.java`
   for the commented `http://10.0.2.2:3002/` line (10.0.2.2 is the emulator's
   route to the host machine's localhost).
3. Run on an emulator or device.

---

## Available scripts

Run these from `server/`:

| Command | What it does |
|---|---|
| `npm start` | Starts the API and serves the React build |
| `npm run check` | Validates config and the database connection, then exits |
| `npm run build` | Builds the React app into `server/build` |
| `npm run clean` | Removes build output |
| `npm run seed` | Inserts the demo account, videos and comments |

---

## Deployment

A [`render.yaml`](render.yaml) blueprint is included. On Render, choose
**New → Blueprint**, point it at this repository, and set
`MONGO_CONNECTION_STRING` in the dashboard — everything else is in the
blueprint.

Two things that will bite you if you skip them:

- **Pin the Node version.** `engines.node` is set to `22.x`. Node 24 removed
  `SlowBuffer`, which `jsonwebtoken` still reaches for through its dependency
  chain, so on a newer Node the build succeeds and the process then dies at
  startup with `Cannot read properties of undefined (reading 'prototype')`.
- **Open the Atlas IP access list.** Hosted apps get no fixed outbound IP, so
  Atlas → Network Access must include `0.0.0.0/0`. Without it the app starts,
  fails to reach the database, and exits. Run `npm run check` to confirm.

Render runs the app as an ordinary long-lived Node process, which suits video
streaming. Serverless platforms such as Vercel impose per-request time and
response-size limits that make streaming from a function awkward.

Set these environment variables on whatever host you use:

| Variable | Required | Notes |
|---|---|---|
| `MONGO_CONNECTION_STRING` | yes | `MONGODB_URI` is accepted as an alias |
| `JWT_SECRET` | yes | Long random string |
| `MONGO_DB_NAME` | no | Defaults to `YouTube` |
| `JWT_EXPIRES_IN` | no | Defaults to `7d` |
| `MAX_UPLOAD_MB` | no | Defaults to `25` |
| `PORT` | no | Usually set by the host |

Atlas **Network Access** must allow `0.0.0.0/0`, because hosted apps do not get
a fixed outbound IP.

`GET /healthz` returns the process uptime and database connection state for
uptime monitoring.

---

## API

All routes are prefixed with `/api`. Authenticated routes expect
`Authorization: Bearer <token>`.

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/tokens` | – | Log in, returns a JWT |
| `POST` | `/users` | – | Register (multipart, optional `pfp`) |
| `GET` | `/users/:id` | – | Get a user |
| `PATCH` | `/users/:id` | owner | Update display name, password or picture |
| `DELETE` | `/users/:id` | owner | Delete the account and its content |
| `GET` | `/videos` | optional | Recommended videos, personalised when signed in |
| `POST` | `/videos/search` | – | Full-text search, query in the body |
| `GET` | `/users/:id/videos` | – | A user's videos |
| `POST` | `/users/:id/videos` | owner | Upload (multipart: `video`, `thumbnail`, `json`) |
| `GET` | `/users/:id/videos/:pid` | – | Get a video |
| `POST` | `/users/:id/videos/:pid` | optional | Register a view |
| `PATCH` | `/users/:id/videos/:pid` | owner | Edit title or description |
| `DELETE` | `/users/:id/videos/:pid` | owner | Delete a video, its files and comments |
| `GET` | `/users/:id/videos/:pid/comments` | – | List comments |
| `POST` | `/users/:id/videos/:pid/comments` | yes | Add a comment |
| `PATCH` | `/users/:id/videos/:pid/comments/:cid` | author | Edit a comment |
| `DELETE` | `/users/:id/videos/:pid/comments/:cid` | author | Delete a comment |

Outside `/api`: `GET /files/:id` streams a stored file with range support, and
`GET /healthz` reports service health.

---

## Recommendation service (optional)

`cpp/` holds a C++ TCP service that tracks which videos a user has watched and
recommends videos watched by people with overlapping history.

It is optional by design. When `SUGGESTION_SERVER_HOST` and
`SUGGESTION_SERVER_PORT` are unset or unreachable, the API falls back to a
random selection, so the deployed app works without it.

---

## Project layout

```
server/
  app.js              Express setup, database connection, startup
  config/env.js       Environment loading and validation
  db/connection.js    MongoDB connection with diagnostic errors
  routes/             Route definitions
  controllers/        Request handling and authorisation
  services/           Business logic, GridFS storage, JWT
  models/             Mongoose schemas
  scripts/            build, clean, seed, check
  public/             Static assets copied into the React build
web/
  src/                React application
android/
  app/                Android client (Java, MVVM)
cpp/                  C++ recommendation service
```

---

## Notes on the implementation

- Passwords are hashed with bcrypt (10 rounds). Login returns the same response
  for an unknown username and a wrong password, so the endpoint cannot be used
  to discover which usernames exist.
- JWTs expire after 7 days. The web client restores its session from
  `localStorage` and clears it automatically when the server rejects the token.
- View counts use an atomic `$inc`, so simultaneous viewers cannot overwrite
  each other's increment.
- Deleting a video or an account also deletes the associated GridFS files and
  comments, so nothing is orphaned in the storage quota.
- Uploads are capped (25MB by default) and streamed from a temp file into
  GridFS rather than buffered in memory.

---

## Team

Built as a university team project using GitHub branches, pull requests and
code review, with Jira for task tracking.

- Adam Sandler
- Nir Calfon
- Adir Tamam
