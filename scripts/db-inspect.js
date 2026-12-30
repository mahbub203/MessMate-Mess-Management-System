// scripts/db-inspect.js
// Quick terminal viewer for MongoDB collections & document counts: run `npm run db:inspect`

const path = require("path");
require(path.resolve(__dirname, "../messmate-server/node_modules/dotenv")).config({
  path: path.resolve(__dirname, "../messmate-server/.env"),
});
const mongoose = require(path.resolve(__dirname, "../messmate-server/node_modules/mongoose"));
const models = require("../messmate-server/models");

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
