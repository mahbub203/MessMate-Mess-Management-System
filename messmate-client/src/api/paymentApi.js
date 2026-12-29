// api/paymentApi.js - digital payment gateway checkout and manual payment verification CRUD
import client from "./client";

const base = (messId) => `/messes/${messId}/payments`;

export const getPayments = (messId, month) => client.get(base(messId), { params: { month } });
export const checkoutPayment = (messId, data) => client.post(`${base(messId)}/checkout`, data);
export const submitManualPayment = (messId, data) => client.post(base(messId), data);
export const updateManualPayment = (messId, id, data) => client.patch(`${base(messId)}/${id}`, data);
export const reviewPayment = (messId, id, data) => client.patch(`${base(messId)}/${id}/review`, data);
export const deletePayment = (messId, id) => client.delete(`${base(messId)}/${id}`);
