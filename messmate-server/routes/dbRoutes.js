// routes/dbRoutes.js  ->  /api/messes/:messId/db

const router = require("express").Router();
const db = require("../controllers/dbController");
const { requireManager } = require("../middleware/auth");

router.use(requireManager);
router.get("/overview", db.getDbOverview);
router.get("/collection/:name", db.getCollectionDocs);

module.exports = router;
