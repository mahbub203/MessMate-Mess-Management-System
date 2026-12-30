/* ============================================================================
 * FILE: backend-server/database-models/DepositModel.js
 * WHAT THIS FILE DOES: Defines the 'deposits' MongoDB collection: stores every verified money deposit paid by a member and lists all allowed PAYMENT_METHODS.
 * CONNECTED TO: depositAndAdjustmentController.js, paymentController.js, and 09-deposits-and-payments/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add or rename payment methods in PAYMENT_METHODS (e.g. 'Upay', 'CellFin').
 * ============================================================================ */

// models/Deposit.js
// Money a member paid to the mess.

const { Schema, model } = require("mongoose");

const PAYMENT_METHODS = ["Cash", "bKash", "Nagad", "Rocket", "Bank", "Card"];

const depositSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true, min: 0 },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  method: { type: String, enum: PAYMENT_METHODS, required: true },
  reference: { type: String, default: "", trim: true },
});

depositSchema.index({ mess: 1, date: 1 });

module.exports = model("Deposit", depositSchema);
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
