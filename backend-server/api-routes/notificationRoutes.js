/* ============================================================================
 * FILE: backend-server/api-routes/notificationRoutes.js
 * WHAT THIS FILE DOES: Maps Notification endpoints: list alerts, unread badge count, mark read, and delete.
 * CONNECTED TO: feature-controllers/notificationController.js and 13-notifications/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Notification route paths.
 * ============================================================================ */

// routes/notificationRoutes.js  ->  /api/notifications

const router = require("express").Router();
const notifications = require("../feature-controllers/notificationController");
const { requireAuth } = require("../security-middleware/authGuardMiddleware");

router.use(requireAuth);
router.get("/", notifications.getNotifications);
router.get("/unread-count", notifications.getUnreadCount);
router.patch("/read-all", notifications.markAllRead);
router.patch("/:id/read", notifications.markRead);
router.delete("/:id", notifications.deleteNotification);

module.exports = router;
