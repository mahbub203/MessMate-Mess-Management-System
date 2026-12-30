/* ============================================================================
 * FILE: frontend-website/src/api-connections/paymentApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Online Payment Gateway Checkout, manual TrxID submission CRUD, and Manager Approve/Reject.
 * CONNECTED TO: backend-server/api-routes/paymentRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend payment URLs.
 * ============================================================================ */

// api/paymentApi.js - digital payment gateway checkout and manual payment verification CRUD
import client from "./axiosClient";

const base = (messId) => `/messes/${messId}/payments`;

export const getPayments = (messId, month) => client.get(base(messId), { params: { month } });
export const checkoutPayment = (messId, data) => client.post(`${base(messId)}/checkout`, data);
export const submitManualPayment = (messId, data) => client.post(base(messId), data);
export const updateManualPayment = (messId, id, data) => client.patch(`${base(messId)}/${id}`, data);
export const reviewPayment = (messId, id, data) => client.patch(`${base(messId)}/${id}/review`, data);
export const deletePayment = (messId, id) => client.delete(`${base(messId)}/${id}`);
