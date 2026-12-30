/* ============================================================================
 * FILE: backend-server/database-models/BazarModel.js
 * WHAT THIS FILE DOES: Defines the 'bazars' MongoDB collection: stores every grocery / meal cost record (date, purchaser, amount, item description, note).
 * CONNECTED TO: mealCostBazarController.js, aiAssistantController.js, and 07-meal-cost-bazar/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add extra fields like receiptPhotoUrl or category if desired.
 * ============================================================================ */

// models/Bazar.js
// One meal cost (shopping) of a mess. The app shows it as "Meal Cost".

const { Schema, model } = require("mongoose");

const bazarSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  purchaser: { type: Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  description: { type: String, default: "", trim: true },
  amount: { type: Number, required: true, min: 0 },
  note: { type: String, default: "", trim: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
});

bazarSchema.index({ mess: 1, date: 1 });

module.exports = model("Bazar", bazarSchema);
