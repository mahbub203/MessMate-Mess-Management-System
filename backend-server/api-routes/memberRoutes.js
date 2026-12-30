/* ============================================================================
 * FILE: backend-server/api-routes/memberRoutes.js
 * WHAT THIS FILE DOES: Maps Member list, add/remove member, meal ON/OFF toggle, and individual member history URLs.
 * CONNECTED TO: feature-controllers/memberController.js and 05-members/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Change whether a route requires Manager role (requireManager).
 * ============================================================================ */

// routes/memberRoutes.js  ->  /api/messes/:messId/members
// (login and membership are already checked in messRoutes.js)

const router = require("express").Router();
const members = require("../feature-controllers/memberController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", members.getMembers);
router.post("/", requireManager, members.addMember);
router.delete("/:userId", requireManager, members.removeMember);
router.patch("/:userId/meal-on", members.setMealOn); // manager: anyone, member: only themself
router.get("/:userId/history", members.getHistory); // manager: anyone, member: only themself

module.exports = router;
