/* ============================================================================
 * FILE: frontend-website/src/api-connections/mealCostBazarApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Meal Cost (Bazar) CRUD.
 * CONNECTED TO: backend-server/api-routes/mealCostBazarRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend bazar URLs.
 * ============================================================================ */

// api/bazarApi.js - bazar costs
import client from "./axiosClient";

const url = (messId) => `/messes/${messId}/bazar`;

// filters = { month, date, purchaser }
export const getBazar = (messId, filters) => client.get(url(messId), { params: filters });
export const addBazar = (messId, data) => client.post(url(messId), data);
export const updateBazar = (messId, id, data) => client.patch(`${url(messId)}/${id}`, data);
export const deleteBazar = (messId, id) => client.delete(`${url(messId)}/${id}`);
