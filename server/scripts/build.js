const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

/**
 * Cross-platform build.
 *
 * Replaces the previous npm script, which chained `rmdir /s /q`, `xcopy` and
 * `move` — Windows cmd builtins that do not exist on any Linux host, so the
 * build step failed immediately on deploy.
 *
 * Steps:
 *   1. remove previous build output
 *   2. copy server/public into web/public  (favicon, index.html, placeholders,
 *      sample videos — the React build needs them as its public directory)
 *   3. install web dependencies if missing, then run the React build
 *   4. move web/build to server/build, where Express serves it
 */
const SERVER_DIR = path.join(__dirname, "..");
const WEB_DIR = path.join(SERVER_DIR, "..", "web");

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

function run(args, cwd, extraEnv = {}) {
  console.log(`\n> npm ${args.join(" ")}   (in ${path.basename(cwd)})`);
  execFileSync(npmCommand, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
    shell: process.platform === "win32",
  });
}

function removeIfPresent(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

console.log("Cleaning previous build output...");
removeIfPresent(path.join(SERVER_DIR, "build"));
removeIfPresent(path.join(WEB_DIR, "public"));
removeIfPresent(path.join(WEB_DIR, "build"));

console.log("Copying server/public -> web/public ...");
fs.cpSync(path.join(SERVER_DIR, "public"), path.join(WEB_DIR, "public"), {
  recursive: true,
});

if (!fs.existsSync(path.join(WEB_DIR, "node_modules"))) {
  console.log("Installing web dependencies...");
  run(["install", "--no-audit", "--no-fund"], WEB_DIR);
}

console.log("Building the React app...");
run(["run", "build"], WEB_DIR, {
  // Hosts set CI=true, and Create React App treats every ESLint warning as a
  // fatal error when CI is true. This project has warnings, so without this
  // the deploy fails with "Treating warnings as errors because process.env.CI
  // = true" while building fine on a developer machine.
  CI: "false",
});

console.log("Moving web/build -> server/build ...");
fs.cpSync(path.join(WEB_DIR, "build"), path.join(SERVER_DIR, "build"), {
  recursive: true,
});
removeIfPresent(path.join(WEB_DIR, "build"));

console.log("\nBuild complete. Run `npm start` to serve it.");
