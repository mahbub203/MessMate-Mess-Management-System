/* ============================================================================
 * FILE: frontend-website/src/api-connections/bazarScheduleApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Bazar Schedule CRUD and 2-week auto-assignment.
 * CONNECTED TO: backend-server/api-routes/bazarScheduleRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend schedule URLs.
 * ============================================================================ */

// api/scheduleApi.js - bazar schedule
import client from "./axiosClient";

const url = (messId) => `/messes/${messId}/schedule`;

export const getSchedule = (messId) => client.get(url(messId));
export const addSchedule = (messId, data) => client.post(url(messId), data);
export const updateSchedule = (messId, id, data) => client.patch(`${url(messId)}/${id}`, data);
export const setScheduleDone = (messId, id, done) => client.patch(`${url(messId)}/${id}/done`, { done });
export const deleteSchedule = (messId, id) => client.delete(`${url(messId)}/${id}`);
export const autoSchedule = (messId, from) => client.post(`${url(messId)}/auto`, { from });
