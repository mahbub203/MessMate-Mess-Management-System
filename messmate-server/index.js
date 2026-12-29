// index.js
// Starts the MessMate API: middleware, routes, error handler and the server itself.

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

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
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/join-requests", require("./routes/joinRequestRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/messes", require("./routes/messRoutes")); // also holds members, meals, bazar, deposits, payments, polls & AI

// Serve built React frontend in single-server / cloud production deployments when NODE_ENV=production
const clientDist = path.resolve(__dirname, "../messmate-client/dist");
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
