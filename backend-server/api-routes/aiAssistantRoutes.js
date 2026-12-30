/* ============================================================================
 * FILE: backend-server/api-routes/aiAssistantRoutes.js
 * WHAT THIS FILE DOES: Maps AI endpoints: /insights (month-end forecast), /chat (English/Banglish Q&A), and /parse-bazar (smart receipt text auto-fill).
 * CONNECTED TO: feature-controllers/aiAssistantController.js, 11-ai-assistant/, and 07-meal-cost-bazar/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions or new AI endpoint paths.
 * ============================================================================ */

// routes/aiRoutes.js  ->  /api/messes/:messId/ai

const router = require("express").Router();
const ai = require("../feature-controllers/aiAssistantController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/insights", ai.getInsights);
router.post("/chat", ai.chatWithAi);
router.post("/parse-bazar", requireManager, ai.parseBazarText);

module.exports = router;
