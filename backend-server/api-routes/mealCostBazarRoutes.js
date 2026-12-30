/* ============================================================================
 * FILE: backend-server/api-routes/mealCostBazarRoutes.js
 * WHAT THIS FILE DOES: Maps Meal Cost (Bazar) CRUD endpoints: list, add, edit, and delete grocery expenses.
 * CONNECTED TO: feature-controllers/mealCostBazarController.js and 07-meal-cost-bazar/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions for adding/editing bazar records.
 * ============================================================================ */

// routes/bazarRoutes.js  ->  /api/messes/:messId/bazar

const router = require("express").Router();
const bazar = require("../feature-controllers/mealCostBazarController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", bazar.getBazar);
router.post("/", requireManager, bazar.addBazar);
router.patch("/:id", requireManager, bazar.updateBazar);
router.delete("/:id", requireManager, bazar.deleteBazar);

module.exports = router;
