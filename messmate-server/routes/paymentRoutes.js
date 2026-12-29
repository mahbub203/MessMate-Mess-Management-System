// routes/paymentRoutes.js  ->  /api/messes/:messId/payments

const router = require("express").Router();
const payments = require("../controllers/paymentController");
const { requireManager } = require("../middleware/auth");

router.get("/", payments.getPayments);
router.post("/checkout", payments.checkoutPayment);
router.post("/", payments.submitManualPayment);
router.patch("/:id", payments.updateManualPayment);
router.patch("/:id/review", requireManager, payments.reviewPayment);
router.delete("/:id", payments.deletePayment);

module.exports = router;
