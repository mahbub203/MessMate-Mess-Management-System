/* ============================================================================
 * FILE: frontend-website/src/api-connections/databaseExplorerApi.js
 * WHAT THIS FILE DOES: Frontend API calls for the Live MongoDB Database Explorer.
 * CONNECTED TO: backend-server/api-routes/databaseExplorerRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend DB explorer URLs.
 * ============================================================================ */

// api/dbApi.js - live MongoDB database explorer endpoints (manager only)
import client from "./axiosClient";

const base = (messId) => `/messes/${messId}/db`;

export const getDbOverview = (messId) => client.get(`${base(messId)}/overview`);
export const getDbCollection = (messId, name, limit = 25) =>
  client.get(`${base(messId)}/collection/${name}`, { params: { limit } });
