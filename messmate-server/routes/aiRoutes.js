// routes/aiRoutes.js  ->  /api/messes/:messId/ai

const router = require("express").Router();
const ai = require("../controllers/aiController");
const { requireManager } = require("../middleware/auth");

router.get("/insights", ai.getInsights);
router.post("/chat", ai.chatWithAi);
router.post("/parse-bazar", requireManager, ai.parseBazarText);

module.exports = router;
