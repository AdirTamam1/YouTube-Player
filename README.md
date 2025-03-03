# YouTube

# PART 3 SUBMISSION
The submission of the third part is in the dedicated **part-3-submission** branch. The last commit of that branch is the state at which we submitted this part.

## How to Run

Run the server as described in the part 2 submission with the following changes:

- Make sure you have MongoDB installed and running (In the default port).
- Add the follwing to the .env.local file in the server directory (in addition to the existing content):
```
MONGO_CONNECTION_STRING="mongodb://localhost:27017/YouTube"
```

Run the android app as described in the part 1 submission.
> [!NOTE]
> Make sure to sync the project in Android Studio before running it.



# PART 2 SUBMISSION
The submission of the second part is in the dedicated **part-2-submission** branch. The last commit of that branch is the state at which we submitted this part.

## How to Run
In the [`server`](./server/) directory, create a .env.local file under the env folder (create one) with the following content:
```
PORT=3002
JWT_SECRET="secret"
```
You can change the port number or the JWT secret if you want.

The server directory should look like this:
```
server
│   env
│   │   .env.local
│   controllers
│   models
│   routes
│   ...
```

Then run the following commands (assuming you use windows) from the repo root directory:
```
cd web
npm install
cd ../server
npm install
npm run build
npm start
```

Go to http://localhost:3002/ to see the web app.


# PART 1 SUBMISSION
The submission of the first part is in the dedicated **part-1-submission** branch. The last commit of that branch is the state at which we submitted this part.

## How to Run

### Web

Change the directory to web:
```
cd web
```

Install packages:
```
npm install
```

Start the development server:
```
npm start
```

### Android

Open the [`android`](./android/) directory as a new project in Android Studio.
Wait for the project to sync.
Click run.



## How did we work
We first did a meeting where we discussed about the project and created the GitHub repo and Jira project. Then, everyone added all tasks that we needed to do, and organized them into Epics. Then, everyone chose the tasks that they wanted to do and assigned themselves to those tasks. Every person then created a branch that's specific to a feature or a group of tasks that they chose, and worked on that branch. After they completed, they created a pull request and waited for everyone to review their changes before merging.
We had a meeting in the halfway point of completing the assignment, where everyone showed off everything that they did so far.
In the final day, we had an in-person meeting where we finalized things before submission.


