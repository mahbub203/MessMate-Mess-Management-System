/* ============================================================================
 * FILE: scripts/db-inspect.js
 * WHAT THIS FILE DOES: Terminal Database Inspector (`npm run db:inspect`). Connects to
 *   MongoDB and prints a live table of all 12 collections and exact document counts.
 * CONNECTED TO: backend-server/.env (MONGO_URI) and backend-server/database-models/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Output formatting or add sample document printing if desired.
 * ============================================================================ */

const path = require("path");
require(path.resolve(__dirname, "../backend-server/node_modules/dotenv")).config({
  path: path.resolve(__dirname, "../backend-server/.env"),
});
const mongoose = require(path.resolve(__dirname, "../backend-server/node_modules/mongoose"));
const models = require("../backend-server/database-models");

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`\nConnected to MongoDB: ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}\n`);

  const rows = [];
  let total = 0;
  for (const [modelName, Model] of Object.entries(models)) {
    const count = await Model.countDocuments({});
    total += count;
    rows.push({
      Model: modelName,
      Collection: Model.collection.name,
      Documents: count,
    });
  }

  console.table(rows);
  console.log(`Total collections: ${rows.length} | Total documents: ${total}\n`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Database inspection failed:", err.message);
  process.exit(1);
});
