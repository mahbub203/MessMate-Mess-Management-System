/* ============================================================================
 * FILE: backend-server/feature-controllers/databaseExplorerController.js
 * WHAT THIS FILE DOES: Read-only MongoDB Database Explorer API: reads live database name, version, all 12 collections, document counts, schema fields, and latest documents (hiding password hashes).
 * CONNECTED TO: 12-database-explorer/DatabaseExplorerPage.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Default row limit (currently 25, max 100).
 * ============================================================================ */

// controllers/dbController.js
// Read-only live MongoDB Database Explorer for the Mess Manager (great for live database inspection & demos).

const mongoose = require("mongoose");
const models = require("../database-models");
const httpError = require("../validation-and-helpers/httpErrorHelper");

const MODEL_LIST = Object.entries(models).map(([modelName, Model]) => ({
  modelName,
  collectionName: Model.collection.name,
  Model,
}));

const MODEL_BY_COLLECTION = Object.fromEntries(
  MODEL_LIST.map((entry) => [entry.collectionName, entry])
);

function sanitizeDoc(doc) {
  const copy = { ...doc };
  if (copy.passwordHash) {
    copy.passwordHash = "[bcrypt-hashed-password]";
  }
  return copy;
}

// ---------- GET /api/messes/:messId/db/overview ----------

async function getDbOverview(req, res) {
  const conn = mongoose.connection;
  const db = conn.db;

  let serverVersion = "7.x";
  try {
    const buildInfo = await db.admin().command({ buildInfo: 1 });
    serverVersion = buildInfo.version || serverVersion;
  } catch {
    // Non-admin cloud clusters (e.g., Atlas M0) may restrict buildInfo; ignore gracefully
  }

  const collections = await Promise.all(
    MODEL_LIST.map(async ({ modelName, collectionName, Model }) => {
      const [count, indexes] = await Promise.all([
        Model.countDocuments({}),
        Model.collection.indexes().catch(() => []),
      ]);
      const fields = Object.entries(Model.schema.paths)
        .filter(([key]) => key !== "__v")
        .map(([key, schemaType]) => ({
          name: key,
          type: schemaType.instance || "Mixed",
          required: Boolean(schemaType.isRequired),
        }));

      return {
        modelName,
        collectionName,
        count,
        indexCount: indexes.length,
        fields,
      };
    })
  );

  const totalDocuments = collections.reduce((sum, item) => sum + item.count, 0);

  res.json({
    status: conn.readyState === 1 ? "Connected" : "Disconnected",
    databaseName: conn.name,
    host: `${conn.host}:${conn.port}`,
    serverVersion,
    collectionCount: collections.length,
    totalDocuments,
    collections,
  });
}

// ---------- GET /api/messes/:messId/db/collection/:name ----------

async function getCollectionDocs(req, res) {
  const entry = MODEL_BY_COLLECTION[req.params.name];
  if (!entry) throw httpError(404, "Collection not found.");

  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
  const [total, rawDocs] = await Promise.all([
    entry.Model.countDocuments({}),
    entry.Model.find({}).sort({ _id: -1 }).limit(limit).lean(),
  ]);

  res.json({
    modelName: entry.modelName,
    collectionName: entry.collectionName,
    total,
    showing: rawDocs.length,
    documents: rawDocs.map(sanitizeDoc),
  });
}

module.exports = { getDbOverview, getCollectionDocs };
