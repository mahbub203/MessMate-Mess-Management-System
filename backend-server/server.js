/* ============================================================================
 * FILE: backend-server/server.js
 * WHAT THIS FILE DOES: Main startup file for the Backend API server. Connects to MongoDB, turns on security/CORS rules, and registers every API address.
 * CONNECTED TO: database-connection/connectMongoDB.js, all files in api-routes/, and backend-server/.env
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Default fallback port number (currently 5000 if PORT is not set in .env)
 *   - Welcome text shown at '/' ('MessMate API is running')
 *   - Add new top-level '/api/...' routes here if you create a brand-new module
 * ============================================================================ */

// index.js
// Starts the MessMate API: middleware, routes, error handler and the server itself.

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./database-connection/connectMongoDB");
const { notFound, errorHandler } = require("./security-middleware/errorHandlerMiddleware");

const app = express();
const port = process.env.PORT || 5000;

// ---------- Middleware ----------
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  })
);
app.use(express.json());
app.use((req, res, next) => {
  req.body = req.body || {}; // requests without a body get an empty object
  next();
});

// ---------- Routes ----------
app.use("/api/auth", require("./api-routes/authRoutes"));
app.use("/api/join-requests", require("./api-routes/joinRequestRoutes"));
app.use("/api/notifications", require("./api-routes/notificationRoutes"));
app.use("/api/messes", require("./api-routes/messRoutes")); // also holds members, meals, bazar, deposits, payments, polls & AI

// Serve built React frontend in single-server / cloud production deployments when NODE_ENV=production
const clientDist = path.resolve(__dirname, "../frontend-website/dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("/{*splat}", (req, res) => res.sendFile(path.join(clientDist, "index.html")));
} else {
  app.get("/", (req, res) => res.send("MessMate API is running"));
}

// ---------- Errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

// ---------- Start ----------
async function start() {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    throw new Error("JWT_SECRET and MONGO_URI are missing. Copy .env.example to .env first.");
  }
  await connectDB();
  app.listen(port, () => console.log(`MessMate API is running on port ${port}`));
}

start().catch((error) => {
  console.error("Server could not start:", error.message);
  process.exit(1);
});
