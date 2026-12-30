/* ============================================================================
 * FILE: frontend-website/src/api-connections/messApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Messes, Summary, Months, Invite codes, Ownership transfer, and Join requests.
 * CONNECTED TO: backend-server/api-routes/messRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend /api/messes URLs.
 * ============================================================================ */

// api/messApi.js - messes, invitation, ownership and join requests
import client from "./axiosClient";

// ---------- Messes ----------
export const getMyMesses = () => client.get("/messes");
export const createMess = (data) => client.post("/messes", data);
export const getMess = (messId) => client.get(`/messes/${messId}`);
export const updateMess = (messId, data) => client.patch(`/messes/${messId}`, data);
export const deleteMess = (messId) => client.delete(`/messes/${messId}`);
export const leaveMess = (messId) => client.post(`/messes/${messId}/leave`);
export const transferOwnership = (messId, userId) => client.post(`/messes/${messId}/transfer`, { userId });

// ---------- Month numbers ----------
export const getMonths = (messId) => client.get(`/messes/${messId}/months`);
export const getSummary = (messId, month) => client.get(`/messes/${messId}/summary`, { params: { month } });

// ---------- Invitation code ----------
export const regenerateInvite = (messId) => client.post(`/messes/${messId}/invite`);
export const revokeInvite = (messId) => client.delete(`/messes/${messId}/invite`);

// ---------- Join requests ----------
export const getMyRequests = () => client.get("/join-requests");
export const sendJoinRequest = (code) => client.post("/join-requests", { code });
export const getPendingRequests = (messId) => client.get(`/messes/${messId}/requests`);
export const answerRequest = (messId, requestId, status) =>
  client.patch(`/messes/${messId}/requests/${requestId}`, { status });
