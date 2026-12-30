/* ============================================================================
 * FILE: frontend-website/src/api-connections/notificationApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Notifications list, unread count, mark read, and delete.
 * CONNECTED TO: backend-server/api-routes/notificationRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend notification URLs.
 * ============================================================================ */

// api/notificationApi.js - the user's own notifications
import client from "./axiosClient";

export const getNotifications = () => client.get("/notifications");
export const getUnreadCount = () => client.get("/notifications/unread-count");
export const markAllRead = () => client.patch("/notifications/read-all");
export const markRead = (id) => client.patch(`/notifications/${id}/read`);
export const deleteNotification = (id) => client.delete(`/notifications/${id}`);
