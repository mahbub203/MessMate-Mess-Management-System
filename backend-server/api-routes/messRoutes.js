/* ============================================================================
 * FILE: backend-server/api-routes/messRoutes.js
 * WHAT THIS FILE DOES: Master router for everything inside a mess (/api/messes/:messId/...). Checks login and mess membership before forwarding to each feature's routes.
 * CONNECTED TO: All sub-route files inside backend-server/api-routes/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Register any new mess feature route here.
 * ============================================================================ */

// routes/messRoutes.js  ->  /api/messes
// Everything under /:messId first checks that the user belongs to that mess.

const router = require("express").Router();
const mess = require("../feature-controllers/messController");
const { requireAuth, requireMessMember, requireManager } = require("../security-middleware/authGuardMiddleware");

router.use(requireAuth);

// ---------- My messes ----------
router.get("/", mess.getMyMesses);
router.post("/", mess.createMess);

// ---------- One mess ----------
router.use("/:messId", requireMessMember);
router.get("/:messId", mess.getMess);
router.patch("/:messId", requireManager, mess.updateMess);
router.delete("/:messId", requireManager, mess.deleteMess);
router.get("/:messId/months", mess.getMonths);
router.get("/:messId/summary", mess.getSummary);

// ---------- Invitation, ownership, leaving ----------
router.post("/:messId/invite", requireManager, mess.regenerateInvite);
router.delete("/:messId/invite", requireManager, mess.revokeInvite);
router.post("/:messId/transfer", requireManager, mess.transferOwnership);
router.post("/:messId/leave", mess.leaveMess);

// ---------- Resources inside a mess ----------
router.use("/:messId/members", require("./memberRoutes"));
router.use("/:messId/requests", require("./messJoinApprovalRoutes"));
router.use("/:messId/meals", require("./mealRoutes"));
router.use("/:messId/bazar", require("./mealCostBazarRoutes"));
router.use("/:messId/schedule", require("./bazarScheduleRoutes"));
router.use("/:messId/deposits", require("./depositRoutes"));
router.use("/:messId/payments", require("./paymentRoutes"));
router.use("/:messId/adjustments", require("./balanceAdjustmentRoutes"));
router.use("/:messId/polls", require("./weekendPollRoutes"));
router.use("/:messId/ai", require("./aiAssistantRoutes"));
router.use("/:messId/db", require("./databaseExplorerRoutes"));

module.exports = router;
