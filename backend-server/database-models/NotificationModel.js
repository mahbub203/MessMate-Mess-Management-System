/* ============================================================================
 * FILE: backend-server/database-models/NotificationModel.js
 * WHAT THIS FILE DOES: Defines the 'notifications' MongoDB collection: stores alert messages shown under the Bell icon and Notifications page.
 * CONNECTED TO: notificationController.js, notificationSender.js, and 13-notifications/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add new notification categories to NOTIFICATION_TYPES.
 * ============================================================================ */

// models/Notification.js
// A message for one user about something that happened in a mess.

const { Schema, model } = require("mongoose");

const NOTIFICATION_TYPES = ["Poll", "Membership", "Meal Cost", "Deposit", "Bazar Schedule"];

const notificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  type: { type: String, enum: NOTIFICATION_TYPES, required: true }, // used by the type filter
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

notificationSchema.index({ user: 1, createdAt: -1 });

module.exports = model("Notification", notificationSchema);
