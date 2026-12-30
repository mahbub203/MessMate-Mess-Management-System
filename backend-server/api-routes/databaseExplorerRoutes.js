/* ============================================================================
 * FILE: backend-server/api-routes/databaseExplorerRoutes.js
 * WHAT THIS FILE DOES: Maps Manager-only live MongoDB Database Explorer endpoints (/overview and /collection/:name).
 * CONNECTED TO: feature-controllers/databaseExplorerController.js and 12-database-explorer/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Remove requireManager if you want regular members to view the database too.
 * ============================================================================ */

// routes/dbRoutes.js  ->  /api/messes/:messId/db

const router = require("express").Router();
const db = require("../feature-controllers/databaseExplorerController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.use(requireManager);
router.get("/overview", db.getDbOverview);
router.get("/collection/:name", db.getCollectionDocs);

module.exports = router;
