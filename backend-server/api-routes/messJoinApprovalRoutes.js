/* ============================================================================
 * FILE: backend-server/api-routes/messJoinApprovalRoutes.js
 * WHAT THIS FILE DOES: Maps manager endpoints to view pending join requests and Approve or Reject applicants.
 * CONNECTED TO: feature-controllers/joinRequestController.js and PendingJoinRequestsCard.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Manager-only permission rules for join approvals.
 * ============================================================================ */

// routes/requestRoutes.js  ->  /api/messes/:messId/requests (manager only)

const router = require("express").Router();
const requests = require("../feature-controllers/joinRequestController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.use(requireManager);
router.get("/", requests.getPendingRequests);
router.patch("/:requestId", requests.answerRequest);

module.exports = router;
