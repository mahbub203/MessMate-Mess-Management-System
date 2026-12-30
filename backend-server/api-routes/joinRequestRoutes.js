/* ============================================================================
 * FILE: backend-server/api-routes/joinRequestRoutes.js
 * WHAT THIS FILE DOES: Maps user endpoints to view their own join requests or send a new join request using an invite code.
 * CONNECTED TO: feature-controllers/joinRequestController.js and 03-my-messes/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add join-request endpoints here.
 * ============================================================================ */

// routes/joinRequestRoutes.js  ->  /api/join-requests (for the person who wants to join)

const router = require("express").Router();
const requests = require("../feature-controllers/joinRequestController");
const { requireAuth } = require("../security-middleware/authGuardMiddleware");

router.use(requireAuth);
router.get("/", requests.getMyRequests);
router.post("/", requests.sendRequest);

module.exports = router;
