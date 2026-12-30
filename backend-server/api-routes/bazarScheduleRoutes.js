/* ============================================================================
 * FILE: backend-server/api-routes/bazarScheduleRoutes.js
 * WHAT THIS FILE DOES: Maps Bazar Schedule endpoints: list schedule, assign day, auto-schedule 2 weeks, mark Done, and delete.
 * CONNECTED TO: feature-controllers/bazarScheduleController.js and 08-bazar-schedule/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Permissions for managing the bazar duty schedule.
 * ============================================================================ */

// routes/scheduleRoutes.js  ->  /api/messes/:messId/schedule

const router = require("express").Router();
const schedule = require("../feature-controllers/bazarScheduleController");
const { requireManager } = require("../security-middleware/authGuardMiddleware");

router.get("/", schedule.getSchedule);
router.post("/", requireManager, schedule.addSchedule);
router.post("/auto", requireManager, schedule.autoSchedule);
router.patch("/:id", requireManager, schedule.updateSchedule);
router.patch("/:id/done", requireManager, schedule.setDone);
router.delete("/:id", requireManager, schedule.deleteSchedule);

module.exports = router;
