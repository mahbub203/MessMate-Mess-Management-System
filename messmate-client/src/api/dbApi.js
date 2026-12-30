// api/dbApi.js - live MongoDB database explorer endpoints (manager only)
import client from "./client";

const base = (messId) => `/messes/${messId}/db`;

export const getDbOverview = (messId) => client.get(`${base(messId)}/overview`);
export const getDbCollection = (messId, name, limit = 25) =>
  client.get(`${base(messId)}/collection/${name}`, { params: { limit } });
