/* ============================================================================
 * FILE: backend-server/api-routes/balanceAdjustmentRoutes.js
 * WHAT THIS FILE DOES: Maps Balance Adjustment CRUD endpoints (credit/due adjustments by manager).
 * CONNECTED TO: feature-controllers/depositAndAdjustmentController.js and 09-deposits-and-payments/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions for balance adjustments.
 * ============================================================================ */

// routes/adjustmentRoutes.js  ->  /api/messes/:messId/adjustments

const router = require("express").Router();
const deposits = require("../feature-controllers/depositAndAdjustmentController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", deposits.getAdjustments); // a member gets only their own
router.post("/", requireManager, deposits.addAdjustment);
router.patch("/:id", requireManager, deposits.updateAdjustment);
router.delete("/:id", requireManager, deposits.deleteAdjustment);

module.exports = router;
