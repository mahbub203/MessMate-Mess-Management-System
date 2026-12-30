/* ============================================================================
 * FILE: backend-server/api-routes/depositRoutes.js
 * WHAT THIS FILE DOES: Maps Deposit CRUD endpoints: list deposits, add, edit, and delete.
 * CONNECTED TO: feature-controllers/depositAndAdjustmentController.js and 09-deposits-and-payments/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions for deposit CRUD.
 * ============================================================================ */

// routes/depositRoutes.js  ->  /api/messes/:messId/deposits

const router = require("express").Router();
const deposits = require("../feature-controllers/depositAndAdjustmentController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", deposits.getDeposits); // a member gets only their own
router.post("/", requireManager, deposits.addDeposit);
router.patch("/:id", requireManager, deposits.updateDeposit);
router.delete("/:id", requireManager, deposits.deleteDeposit);

module.exports = router;
