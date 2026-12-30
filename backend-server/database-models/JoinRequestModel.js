/* ============================================================================
 * FILE: backend-server/database-models/JoinRequestModel.js
 * WHAT THIS FILE DOES: Defines the 'joinrequests' MongoDB collection: stores pending requests from users who typed an invite code to join a mess.
 * CONNECTED TO: joinRequestController.js and Pending Join Requests card on Dashboard/Members
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add optional message/note field if you want applicants to write a note.
 * ============================================================================ */

// models/JoinRequest.js
// A user asking to join a mess. The manager approves or rejects it.

const { Schema, model } = require("mongoose");

const joinRequestSchema = new Schema(
  {
    mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Only one PENDING request per user and mess (asking again after a rejection is allowed)
joinRequestSchema.index(
  { mess: 1, user: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

module.exports = model("JoinRequest", joinRequestSchema);
