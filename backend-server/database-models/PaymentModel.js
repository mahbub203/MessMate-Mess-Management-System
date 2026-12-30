/* ============================================================================
 * FILE: backend-server/database-models/PaymentModel.js
 * WHAT THIS FILE DOES: Defines the 'payments' MongoDB collection: stores online gateway checkouts and manual TrxID payment claims with Pending/Verified/Rejected status and unique TrxID index.
 * CONNECTED TO: paymentController.js and 09-deposits-and-payments/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Minimum/maximum payment amount limits (currently 1 to 500000) or statuses.
 * ============================================================================ */

// models/Payment.js
// Online gateway checkouts and member-submitted payment transactions (with verification workflow).

const { Schema, model } = require("mongoose");
const { PAYMENT_METHODS } = require("./DepositModel");

const PAYMENT_STATUSES = ["Pending", "Verified", "Rejected"];

const paymentSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  deposit: { type: Schema.Types.ObjectId, ref: "Deposit", default: null },
  amount: { type: Number, required: true, min: 1, max: 500000 },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  method: { type: String, enum: PAYMENT_METHODS, required: true },
  mode: { type: String, enum: ["gateway", "manual"], default: "gateway" },
  senderAccount: { type: String, default: "", trim: true },
  trxId: { type: String, required: true, trim: true },
  status: { type: String, enum: PAYMENT_STATUSES, default: "Pending" },
  note: { type: String, default: "", trim: true },
  reviewNote: { type: String, default: "", trim: true },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  createdAt: { type: Date, default: Date.now },
});

paymentSchema.index({ mess: 1, date: -1 });
paymentSchema.index({ mess: 1, trxId: 1 }, { unique: true });

module.exports = model("Payment", paymentSchema);
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
