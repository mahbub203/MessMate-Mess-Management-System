/* ============================================================================
 * FILE: backend-server/api-routes/weekendPollRoutes.js
 * WHAT THIS FILE DOES: Maps Weekend Poll endpoints: list polls, vote, create, publish, close, and delete.
 * CONNECTED TO: feature-controllers/weekendPollController.js and 10-weekend-polls/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions for poll management.
 * ============================================================================ */

// routes/pollRoutes.js  ->  /api/messes/:messId/polls

const router = require("express").Router();
const polls = require("../feature-controllers/weekendPollController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", polls.getPolls);
router.post("/:id/vote", polls.vote);
router.post("/", requireManager, polls.createPoll);
router.post("/:id/publish", requireManager, polls.publishPoll);
router.post("/:id/close", requireManager, polls.closePollNow);
router.delete("/:id", requireManager, polls.deletePoll);

module.exports = router;
