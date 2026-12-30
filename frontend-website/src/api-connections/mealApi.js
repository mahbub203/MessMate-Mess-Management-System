/* ============================================================================
 * FILE: frontend-website/src/api-connections/mealApi.js
 * WHAT THIS FILE DOES: Frontend API calls for daily meal entry and monthly meal history.
 * CONNECTED TO: backend-server/api-routes/mealRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend meal URLs.
 * ============================================================================ */

// api/mealApi.js - daily meals
import client from "./axiosClient";

const url = (messId) => `/messes/${messId}/meals`;

export const getMealDay = (messId, date) => client.get(`${url(messId)}/day`, { params: { date } });
export const saveMealDay = (messId, date, rows) => client.put(`${url(messId)}/day`, { date, rows });
export const getMealHistory = (messId, month) => client.get(`${url(messId)}/history`, { params: { month } });
