/* ============================================================================
 * FILE: backend-server/database-connection/connectMongoDB.js
 * WHAT THIS FILE DOES: Connects the backend server to your MongoDB database using the MONGO_URI address from backend-server/.env and makes sure unique indexes exist.
 * CONNECTED TO: backend-server/.env (MONGO_URI) and backend-server/database-models/index.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - To switch databases (e.g., to MongoDB Atlas cloud), edit MONGO_URI inside backend-server/.env — you normally do not need to edit this file.
 * ============================================================================ */

// config/db.js
// Connects to MongoDB and makes sure all unique indexes exist.

const mongoose = require("mongoose");
const models = require("../database-models");

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI);
  // init() waits until the indexes of a model are ready
  await Promise.all(Object.values(models).map((model) => model.init()));
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = connectDB;
