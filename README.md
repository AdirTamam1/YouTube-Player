# YouTube Clone 🎥  

## Overview  
This project is a **full-stack YouTube clone** that allows users to:  
- Upload and watch videos  
- Comment on videos  
- Manage a personal profile with profile picture  
- Sign up and log in securely with **JWT authentication**  

It provides a **web application** (React + Bootstrap) and a **native Android application**, both powered by a **Node.js backend** and **MongoDB database**.  
The backend exposes a clean **REST API** for authentication, video management, and comments.  

This project was developed as a team assignment, with collaboration workflows using GitHub branches, pull requests, and code reviews.  

---

## Technologies  
**Frontend**  
- React  
- Bootstrap  

**Mobile**  
- Android (Java/Kotlin, Android Studio)  

**Backend**  
- Node.js (custom REST API)  
- JWT Authentication  
- MongoDB (Mongoose ODM if applicable)  

**Collaboration & Tools**  
- GitHub for version control & branching strategy  
- Jira for task management and epics  
- Code reviews & in-person sync meetings  

---

## How to Run  

### Prerequisites  
- Node.js  
- npm  
- MongoDB (running locally on default port)  
- Android Studio (for mobile app)  

### Backend  
1. Navigate to `server` directory.  
2. Create an `env/.env.local` file with:  
   ```env
   PORT=3002
   JWT_SECRET="secret"
   MONGO_CONNECTION_STRING="mongodb://localhost:27017/YouTube"
   ```  
3. Install dependencies and start:  
   ```bash
   cd server
   npm install
   npm run build
   npm start
   ```  

### Web App  
```bash
cd web
npm install
npm start
```  
Visit [http://localhost:3002](http://localhost:3002).  

### Android App  
1. Open the `android` directory in **Android Studio**.  
2. Sync the project.  
3. Run the app on an emulator or device.  

---

## Key Features  
- **JWT Authentication** – secure login/signup with token-based sessions  
- **Video Upload & Streaming** – store metadata in MongoDB, serve video files  
- **Comments System** – add, view, and manage comments on videos  
- **Profiles** – customizable with profile pictures  
- **Cross-platform** – works on Web (React) and Android  
