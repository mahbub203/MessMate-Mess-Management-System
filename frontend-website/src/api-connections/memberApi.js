/* ============================================================================
 * FILE: frontend-website/src/api-connections/memberApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Members list, add/remove member, meal ON/OFF, and member history.
 * CONNECTED TO: backend-server/api-routes/memberRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend member URLs.
 * ============================================================================ */

// api/memberApi.js - members of a mess
import client from "./axiosClient";

const url = (messId) => `/messes/${messId}/members`;

export const getMembers = (messId, month) => client.get(url(messId), { params: { month } });
export const addMember = (messId, data) => client.post(url(messId), data);
export const removeMember = (messId, userId) => client.delete(`${url(messId)}/${userId}`);
export const setMealOn = (messId, userId, mealOn) => client.patch(`${url(messId)}/${userId}/meal-on`, { mealOn });
export const getMemberHistory = (messId, userId, month) =>
  client.get(`${url(messId)}/${userId}/history`, { params: { month } });
