// api/aiApi.js - AI financial insights, natural-language mess Q&A, and smart bazar text parser
import client from "./client";

const base = (messId) => `/messes/${messId}/ai`;

export const getAiInsights = (messId, month) => client.get(`${base(messId)}/insights`, { params: { month } });
export const askMessAi = (messId, data) => client.post(`${base(messId)}/chat`, data);
export const parseBazarWithAi = (messId, rawText) => client.post(`${base(messId)}/parse-bazar`, { rawText });
