/* ============================================================================
 * FILE: backend-server/api-routes/paymentRoutes.js
 * WHAT THIS FILE DOES: Maps Digital Payment Gateway checkout (/checkout), manual TrxID submission CRUD, and manager Approve/Reject (/review).
 * CONNECTED TO: feature-controllers/paymentController.js and 09-deposits-and-payments/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions for payment checkout and approval routes.
 * ============================================================================ */

// routes/paymentRoutes.js  ->  /api/messes/:messId/payments

const router = require("express").Router();
const payments = require("../feature-controllers/paymentController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", payments.getPayments);
router.post("/checkout", payments.checkoutPayment);
router.post("/", payments.submitManualPayment);
router.patch("/:id", payments.updateManualPayment);
router.patch("/:id/review", requireManager, payments.reviewPayment);
router.delete("/:id", payments.deletePayment);

module.exports = router;
