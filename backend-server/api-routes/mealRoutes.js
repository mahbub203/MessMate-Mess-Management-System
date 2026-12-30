/* ============================================================================
 * FILE: backend-server/api-routes/mealRoutes.js
 * WHAT THIS FILE DOES: Maps daily meal entry and monthly meal history API endpoints.
 * CONNECTED TO: feature-controllers/mealController.js and 06-meal-management/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Who can view or save daily meals.
 * ============================================================================ */

// routes/mealRoutes.js  ->  /api/messes/:messId/meals

const router = require("express").Router();
const meals = require("../feature-controllers/mealController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/day", meals.getDay);
router.put("/day", requireManager, meals.saveDay);
router.get("/history", meals.getHistory);

module.exports = router;
