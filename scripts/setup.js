/* ============================================================================
 * FILE: scripts/setup.js
 * WHAT THIS FILE DOES: One-command installer (`npm run setup`) after cloning from GitHub.
 *   Installs backend + frontend packages and automatically creates `.env` files if missing.
 * CONNECTED TO: package.json, backend-server/.env.example, frontend-website/.env.example
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Setup log messages or default secret prefix.
 * ============================================================================ */

const { execSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

function ensureEnv(folder, transform = (s) => s) {
  const envPath = path.join(root, folder, ".env");
  const examplePath = path.join(root, folder, ".env.example");
  if (!fs.existsSync(envPath) && fs.existsSync(examplePath)) {
    const content = transform(fs.readFileSync(examplePath, "utf8"));
    fs.writeFileSync(envPath, content, "utf8");
    console.log(`Created ${folder}/.env from .env.example`);
  } else {
    console.log(`${folder}/.env already exists — kept existing configuration.`);
  }
}

console.log("1/2 Installing root, backend-server, and frontend-website dependencies...");
execSync("npm install && npm run install:all", { cwd: root, stdio: "inherit" });

console.log("\n2/2 Ensuring .env files exist...");
const randomSecret = `messmate_${crypto.randomBytes(24).toString("hex")}`;
ensureEnv("backend-server", (txt) => txt.replace("change_this_to_a_long_random_text", randomSecret));
ensureEnv("frontend-website");

console.log("\nSetup complete! Next commands:");
console.log("  npm run seed       # (optional) populate demo mess data in MongoDB");
console.log("  npm run dev        # start backend API and frontend website");
console.log("  npm run db:inspect # print all 12 MongoDB collections in terminal");
