/* ============================================================================
 * FILE: backend-server/database-models/AdjustmentModel.js
 * WHAT THIS FILE DOES: Defines the 'adjustments' MongoDB collection: stores manual credit (+) or due (-) adjustments added by the manager to a member's balance.
 * CONNECTED TO: depositAndAdjustmentController.js and 09-deposits-and-payments/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add extra tracking fields if needed.
 * ============================================================================ */

// models/Adjustment.js
// A manual change of a member's balance. Positive = credit, negative = due.

const { Schema, model } = require("mongoose");

const adjustmentSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  reason: { type: String, required: true, trim: true },
});

adjustmentSchema.index({ mess: 1, date: 1 });

module.exports = model("Adjustment", adjustmentSchema);
