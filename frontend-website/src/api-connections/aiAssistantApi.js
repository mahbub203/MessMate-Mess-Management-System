/* ============================================================================
 * FILE: frontend-website/src/api-connections/aiAssistantApi.js
 * WHAT THIS FILE DOES: Frontend API calls for AI Insights, AI Chat, and Smart Bazar Text Parser.
 * CONNECTED TO: backend-server/api-routes/aiAssistantRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend AI URLs.
 * ============================================================================ */

// api/aiApi.js - AI financial insights, natural-language mess Q&A, and smart bazar text parser
import client from "./axiosClient";

const base = (messId) => `/messes/${messId}/ai`;

export const getAiInsights = (messId, month) => client.get(`${base(messId)}/insights`, { params: { month } });
export const askMessAi = (messId, data) => client.post(`${base(messId)}/chat`, data);
export const parseBazarWithAi = (messId, rawText) => client.post(`${base(messId)}/parse-bazar`, { rawText });
